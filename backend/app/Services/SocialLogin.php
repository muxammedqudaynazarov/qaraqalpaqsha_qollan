<?php

namespace App\Services;

use App\Enums\Role;
use App\Http\Controllers\Admin\RegisterController;
use App\Models\Author;
use App\Models\SocialAccount;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Socialite\Contracts\User as ProviderUser;

/**
 * Google/Yandex foydalanuvchisini sayt hisobiga moslaydi (spec 11):
 * 1) bog'langan ijtimoiy hisob; 2) provayder tasdiqlagan email bo'yicha mavjud hisob;
 * 3) yangi faol volontyor (ro'yxatdan o'tish ochiq bo'lsa).
 */
class SocialLogin
{
    public function resolve(string $provider, ProviderUser $remote): User
    {
        $user = SocialAccount::where('provider', $provider)
            ->where('provider_user_id', (string) $remote->getId())
            ->first()?->user;

        if ($user === null) {
            $user = $this->byEmail($provider, $remote) ?? $this->create($remote);
            $user->socialAccounts()->create(['provider' => $provider, 'provider_user_id' => (string) $remote->getId()]);
        }

        $this->fillAvatar($user, $remote->getAvatar());

        return $user;
    }

    /**
     * Kirgan foydalanuvchiga xizmat hisobini ulaydi (profil → "Ulaw"). Hisob boshqa foydalanuvchiniki bo'lsa — rad.
     * Shu xizmatdan boshqa hisob ulangan bo'lsa, yangisiga almashtiriladi.
     */
    public function link(User $user, string $provider, ProviderUser $remote): void
    {
        $id = (string) $remote->getId();
        $owner = SocialAccount::where('provider', $provider)->where('provider_user_id', $id)->value('user_id');
        if ($owner !== null && (int) $owner !== (int) $user->id) {
            throw new SocialLoginException('taken');
        }

        $user->socialAccounts()->updateOrCreate(['provider' => $provider], ['provider_user_id' => $id]);
        $this->fillAvatar($user, $remote->getAvatar());
    }

    private function byEmail(string $provider, ProviderUser $remote): ?User
    {
        $email = $this->email($remote);
        if ($email === null) {
            return null;
        }

        $existing = User::whereRaw('lower(email) = ?', [$email])->first();
        if ($existing !== null && ! $this->emailVerified($provider, $remote)) {
            // Tasdiqlanmagan email bilan birovning hisobini egallab bo'lmaydi.
            throw new SocialLoginException('email_taken');
        }

        return $existing;
    }

    private function create(ProviderUser $remote): User
    {
        $email = $this->email($remote) ?? throw new SocialLoginException('email_missing');
        if (! RegisterController::registrationOpen()) {
            throw new SocialLoginException('registration_closed');
        }

        return DB::transaction(fn () => User::create([
            'name' => mb_substr(trim((string) ($remote->getName() ?: $remote->getNickname() ?: strstr($email, '@', true))), 0, 120),
            'email' => $email,
            'password' => null,
            'role' => Role::Volunteer,
            'is_active' => true,
            'must_change_password' => false,
        ]));
    }

    private function email(ProviderUser $remote): ?string
    {
        $email = mb_strtolower(trim((string) $remote->getEmail()));

        return filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : null;
    }

    /** Google javobida `email_verified`; Yandex va GitHub faqat tasdiqlangan pochtani beradi. */
    private function emailVerified(string $provider, ProviderUser $remote): bool
    {
        $raw = method_exists($remote, 'getRaw') ? $remote->getRaw() : [];

        return match ($provider) {
            'google' => ($raw['email_verified'] ?? false) === true,
            'yandex' => true,
            // Socialite GitHub'dan faqat asosiy va tasdiqlangan emailni oladi.
            'github' => true,
            default => false,
        };
    }

    private function fillAvatar(User $user, ?string $avatar): void
    {
        $author = $user->author ?? Author::forUser($user);
        if ($author->avatar_url === null && is_string($avatar) && str_starts_with($avatar, 'https://')) {
            $author->update(['avatar_url' => mb_substr($avatar, 0, 500)]);
        }
    }
}
