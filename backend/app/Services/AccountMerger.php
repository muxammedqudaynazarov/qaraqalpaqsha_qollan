<?php

namespace App\Services;

use App\Enums\ContentType;
use App\Models\Author;
use App\Models\Contribution;
use App\Models\EditSuggestion;
use App\Models\Media;
use App\Models\Revision;
use App\Models\User;
use App\Support\AuthorProfile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Admin: takrorlangan avtorlar va hisoblarni birlashtirish (foydalanuvchi so'rovi, 2026-12-09).
 * Materiallar bittalab emas, bir amal bilan ko'chadi; manba o'chiriladi.
 */
class AccountMerger
{
    /** $from avtorining barcha materiallari $into ga o'tadi; tartib saqlanadi, takrorlar bittaga tushadi. */
    public function mergeAuthors(Author $from, Author $into): Author
    {
        if ($from->is($into)) {
            throw ValidationException::withMessages(['into' => 'Avtordı óz-ózine birlestiriw múmkin emes.']);
        }
        if ($from->user_id !== null && $into->user_id !== null) {
            throw ValidationException::withMessages(['into' => 'Ekewi de paydalanıwshı profili: aldın olardıń akkauntların birlestiriń.']);
        }

        return DB::transaction(function () use ($from, $into) {
            $rows = DB::table('authorables')->where('author_id', $from->id)->get();
            foreach ($rows as $row) {
                $taken = DB::table('authorables')->where('author_id', $into->id)
                    ->where('authorable_type', $row->authorable_type)->where('authorable_id', $row->authorable_id)->exists();
                $query = DB::table('authorables')->where('author_id', $from->id)
                    ->where('authorable_type', $row->authorable_type)->where('authorable_id', $row->authorable_id);
                $taken ? $query->delete() : $query->update(['author_id' => $into->id]);
            }

            $userId = $from->user_id;
            if ($userId !== null) {
                $from->forceFill(['user_id' => null])->saveQuietly(); // unique(user_id)
            }
            $filled = [];
            foreach ([...AuthorProfile::TEXT_FIELDS, ...AuthorProfile::LIST_FIELDS, 'bio', 'avatar_url', 'avatar_media_id', 'cover_media_id'] as $field) {
                $filled[$field] = filled($into->{$field}) ? $into->{$field} : $from->{$field};
            }
            $into->forceFill($filled + [
                'user_id' => $into->user_id ?? $userId,
                'links' => array_filter(($into->links ?? []) + ($from->links ?? [])) ?: null,
            ])->save();
            $from->delete();

            return $into->fresh();
        });
    }

    /**
     * Avtorni akkauntga bog'laydi: foydalanuvchining o'z (avtomatik) profili bo'lsa, u materiallari va
     * to'ldirilgan maydonlari bilan shu avtorga birlashtiriladi. `null` — akkauntdan ajratadi.
     */
    public function linkAuthor(Author $author, ?User $user): Author
    {
        if ($user === null) {
            $author->forceFill(['user_id' => null])->save();

            return $author;
        }
        if ((int) $author->user_id === (int) $user->id) {
            return $author;
        }
        if ($author->user_id !== null) {
            throw ValidationException::withMessages(['user_id' => 'Bul avtor basqa hisapqa baylanǵan: aldın onı ajıratıń.']);
        }
        $own = Author::where('user_id', $user->id)->first();
        if ($own) {
            return $this->mergeAuthors($own, $author);
        }
        $author->forceFill(['user_id' => $user->id])->save();

        return $author;
    }

    /** $from hisobidagi hamma narsa $into ga o'tadi: kirish usullari, materiallar, takliflar, tarix, rasmlar, avtorlik. */
    public function mergeUsers(User $from, User $into, User $actor): User
    {
        if ($from->is($into)) {
            throw ValidationException::withMessages(['into' => 'Hisaptı óz-ózine birlestiriw múmkin emes.']);
        }
        if ($from->is($actor)) {
            throw ValidationException::withMessages(['into' => 'Óz hisabıńızdı basqasına birlestire almaysız.']);
        }

        return DB::transaction(function () use ($from, $into) {
            foreach ($from->socialAccounts as $account) {
                // Shu xizmat $into da allaqachon ulangan bo'lsa, $into nikisi qoladi.
                $into->socialAccounts()->where('provider', $account->provider)->exists()
                    ? $account->delete()
                    : $account->update(['user_id' => $into->id]);
            }

            foreach (ContentType::cases() as $type) {
                $table = (new ($type->modelClass()))->getTable();
                DB::table($table)->where('author_id', $from->id)->update(['author_id' => $into->id]);
                DB::table($table)->where('reviewed_by', $from->id)->update(['reviewed_by' => $into->id]);
            }
            EditSuggestion::where('user_id', $from->id)->update(['user_id' => $into->id]);
            EditSuggestion::where('reviewer_id', $from->id)->update(['reviewer_id' => $into->id]);
            Revision::where('user_id', $from->id)->update(['user_id' => $into->id]);
            Contribution::where('user_id', $from->id)->update(['user_id' => $into->id]);
            Media::where('uploaded_by', $from->id)->update(['uploaded_by' => $into->id]);

            $fromAuthor = Author::where('user_id', $from->id)->first();
            if ($fromAuthor !== null) {
                $intoAuthor = Author::where('user_id', $into->id)->first();
                if ($intoAuthor !== null) {
                    $fromAuthor->forceFill(['user_id' => null])->saveQuietly();
                    $this->mergeAuthors($fromAuthor, $intoAuthor);
                } else {
                    $fromAuthor->forceFill(['user_id' => $into->id])->save();
                }
            }

            $from->tokens()->delete();
            DB::table('sessions')->where('user_id', $from->id)->delete();
            $from->delete();

            return $into->fresh();
        });
    }
}
