import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import ClassOutlined from "@mui/icons-material/ClassOutlined";
import CodeOutlined from "@mui/icons-material/CodeOutlined";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import HistoryEduOutlined from "@mui/icons-material/HistoryEduOutlined";
import LiveHelpOutlined from "@mui/icons-material/LiveHelpOutlined";
import ManageAccountsOutlined from "@mui/icons-material/ManageAccountsOutlined";
import MenuBookOutlined from "@mui/icons-material/MenuBookOutlined";
import NewspaperOutlined from "@mui/icons-material/NewspaperOutlined";
import PhotoLibraryOutlined from "@mui/icons-material/PhotoLibraryOutlined";
import RateReviewOutlined from "@mui/icons-material/RateReviewOutlined";
import SchoolOutlined from "@mui/icons-material/SchoolOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import type { NavIcon } from "./nav";

export const NAV_ICONS: Record<NavIcon, typeof DashboardOutlined> = {
  dashboard: DashboardOutlined, review: FactCheckOutlined, suggestions: RateReviewOutlined,
  lessons: SchoolOutlined, reference: MenuBookOutlined, news: NewspaperOutlined, recipes: LiveHelpOutlined,
  tasks: AssignmentOutlined, pages: DescriptionOutlined, media: PhotoLibraryOutlined, authors: HistoryEduOutlined,
  languages: CodeOutlined, courses: ClassOutlined, groups: FolderOutlined, sql: StorageOutlined,
  users: ManageAccountsOutlined, settings: SettingsOutlined, profile: AccountCircleOutlined,
};
