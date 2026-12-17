/**
 * The app's icon set: Hugeicons Stroke Rounded (free), 1.5 stroke.
 * Options page: docs/redesign/icon-options.html. The user chose this set on 2026-12-16.
 *
 * Import icons from "@/components/icons", never from "lucide-react" or "@hugeicons/*" directly.
 * The export names keep the old lucide-react names, so call sites did not change when the set changed.
 * To add an icon: find it on https://hugeicons.com (free "Stroke Rounded"), then add one line here.
 */
import {
  Add01Icon,
  UserGroupIcon,
  Clock01Icon,
  Target02Icon,
  ChartIncreaseIcon,
  LockIcon,
  Mail01Icon,
  Coins01Icon,
  PaintBoardIcon,
  Award01Icon,
  Calendar03Icon,
  ChartHistogramIcon,
  ArrowUpRight01Icon,
  ArrowUpDownIcon,
  Copy01Icon,
  GridViewIcon,
  Link01Icon,
  ListViewIcon,
  PencilEdit01Icon,
  Share08Icon,
  Analytics01Icon,
  Alert02Icon,
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  Attachment01Icon,
  BalanceScaleIcon,
  BulbIcon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  CloudUploadIcon,
  ComputerIcon,
  ConstructionIcon,
  DashboardSquare01Icon,
  Delete02Icon,
  Download04Icon,
  DragDropVerticalIcon,
  File02Icon,
  FileAttachmentIcon,
  Files01Icon,
  FileUnknownIcon,
  FloppyDiskIcon,
  InformationCircleIcon,
  LinkSquare02Icon,
  Loading03Icon,
  Logout01Icon,
  MailValidation01Icon,
  MinusSignIcon,
  Moon02Icon,
  Notification01Icon,
  PanelLeftCloseIcon,
  PanelLeftIcon as PanelLeftHuge,
  PanelLeftOpenIcon,
  Presentation01Icon,
  RefreshIcon,
  Search01Icon,
  Settings01Icon,
  SparklesIcon,
  Sun03Icon,
  TaskAdd01Icon,
  Tick02Icon,
  TickDouble02Icon,
  TranslateIcon,
  UnavailableIcon,
  UnfoldMoreIcon,
  Unlink04Icon,
  Upload04Icon,
  UserIcon,
  ViewIcon,
  ViewOffIcon,
  ZoomInAreaIcon,
  BookOpen01Icon,
} from "@hugeicons/core-free-icons"
import { makeIcon } from "./make-icon"

export type { IconComponent, IconProps } from "./make-icon"

// Navigation (sidebar). See nav-items.ts.
export const LayoutDashboard = makeIcon(DashboardSquare01Icon, "LayoutDashboard")
export const TaskAdd = makeIcon(TaskAdd01Icon, "TaskAdd")
export const FileText = makeIcon(File02Icon, "FileText")
export const Presentation = makeIcon(Presentation01Icon, "Presentation")
export const BarChart3 = makeIcon(Analytics01Icon, "BarChart3")
export const Bell = makeIcon(Notification01Icon, "Bell")
export const Settings = makeIcon(Settings01Icon, "Settings")

// Top bar and shell.
export const Search = makeIcon(Search01Icon, "Search")
export const Sun = makeIcon(Sun03Icon, "Sun")
export const Moon = makeIcon(Moon02Icon, "Moon")
export const Monitor = makeIcon(ComputerIcon, "Monitor")
// Collapse / expand are a matching pair (the icon session suggested it; the options page showed only the collapse icon).
export const PanelLeft = makeIcon(PanelLeftHuge, "PanelLeft")
export const PanelLeftIcon = PanelLeft
export const PanelLeftClose = makeIcon(PanelLeftCloseIcon, "PanelLeftClose")
export const PanelLeftOpen = makeIcon(PanelLeftOpenIcon, "PanelLeftOpen")
export const Languages = makeIcon(TranslateIcon, "Languages")
export const LogOut = makeIcon(Logout01Icon, "LogOut")
export const UserRound = makeIcon(UserIcon, "UserRound")
export const ChevronsUpDown = makeIcon(UnfoldMoreIcon, "ChevronsUpDown")

// Actions.
export const Sparkles = makeIcon(SparklesIcon, "Sparkles")
export const ArrowRight = makeIcon(ArrowRight02Icon, "ArrowRight")
export const ArrowLeft = makeIcon(ArrowLeft02Icon, "ArrowLeft")
export const Plus = makeIcon(Add01Icon, "Plus")
export const Minus = makeIcon(MinusSignIcon, "Minus")
export const X = makeIcon(Cancel01Icon, "X")
export const XIcon = X
export const Trash2 = makeIcon(Delete02Icon, "Trash2")
export const RotateCw = makeIcon(RefreshIcon, "RotateCw")
export const Download = makeIcon(Download04Icon, "Download")
export const Upload = makeIcon(Upload04Icon, "Upload")
export const CloudUpload = makeIcon(CloudUploadIcon, "CloudUpload")
export const Paperclip = makeIcon(Attachment01Icon, "Paperclip")
export const Save = makeIcon(FloppyDiskIcon, "Save")
export const ZoomIn = makeIcon(ZoomInAreaIcon, "ZoomIn")
export const Eye = makeIcon(ViewIcon, "Eye")
export const EyeOff = makeIcon(ViewOffIcon, "EyeOff")
export const ExternalLink = makeIcon(LinkSquare02Icon, "ExternalLink")
export const Link2Off = makeIcon(Unlink04Icon, "Link2Off")
export const GripVertical = makeIcon(DragDropVerticalIcon, "GripVertical")
export const Scale = makeIcon(BalanceScaleIcon, "Scale")

// Status and feedback.
export const Check = makeIcon(Tick02Icon, "Check")
export const CheckIcon = Check
export const CheckCheck = makeIcon(TickDouble02Icon, "CheckCheck")
export const CheckCircle2 = makeIcon(CheckmarkCircle02Icon, "CheckCircle2")
export const CircleCheckIcon = CheckCircle2
export const Loader2 = makeIcon(Loading03Icon, "Loader2")
export const Loader2Icon = Loader2
export const AlertCircle = makeIcon(AlertCircleIcon, "AlertCircle")
export const CircleAlert = AlertCircle
export const TriangleAlert = makeIcon(Alert02Icon, "TriangleAlert")
export const TriangleAlertIcon = TriangleAlert
export const OctagonXIcon = makeIcon(CancelCircleIcon, "OctagonXIcon")
export const InfoIcon = makeIcon(InformationCircleIcon, "InfoIcon")
export const Ban = makeIcon(UnavailableIcon, "Ban")
export const MailCheck = makeIcon(MailValidation01Icon, "MailCheck")
export const Lightbulb = makeIcon(BulbIcon, "Lightbulb")
export const Construction = makeIcon(ConstructionIcon, "Construction")

// Files.
export const Files = makeIcon(Files01Icon, "Files")
export const FileType = makeIcon(FileAttachmentIcon, "FileType")
export const FileQuestion = makeIcon(FileUnknownIcon, "FileQuestion")
export const BookOpen = makeIcon(BookOpen01Icon, "BookOpen")

// Chevrons.
export const ChevronDown = makeIcon(ArrowDown01Icon, "ChevronDown")
export const ChevronDownIcon = ChevronDown
export const ChevronUpIcon = makeIcon(ArrowUp01Icon, "ChevronUpIcon")
export const ChevronRightIcon = makeIcon(ArrowRight01Icon, "ChevronRightIcon")

// Library pages (Phase 3).
export const LayoutGrid = makeIcon(GridViewIcon, "LayoutGrid")
export const List = makeIcon(ListViewIcon, "List")
export const Copy = makeIcon(Copy01Icon, "Copy")
export const Share = makeIcon(Share08Icon, "Share")
export const Pencil = makeIcon(PencilEdit01Icon, "Pencil")
export const ArrowUpDown = makeIcon(ArrowUpDownIcon, "ArrowUpDown")
export const Link = makeIcon(Link01Icon, "Link")

// Analytics, Profile, Notifications, Settings (Phase 4).
export const Users = makeIcon(UserGroupIcon, "Users")
export const Clock = makeIcon(Clock01Icon, "Clock")
export const Target = makeIcon(Target02Icon, "Target")
export const TrendingUp = makeIcon(ChartIncreaseIcon, "TrendingUp")
export const Lock = makeIcon(LockIcon, "Lock")
export const Mail = makeIcon(Mail01Icon, "Mail")
export const Coins = makeIcon(Coins01Icon, "Coins")
export const Palette = makeIcon(PaintBoardIcon, "Palette")
export const Award = makeIcon(Award01Icon, "Award")
export const Calendar = makeIcon(Calendar03Icon, "Calendar")
export const ChartHistogram = makeIcon(ChartHistogramIcon, "ChartHistogram")
export const ArrowUpRight = makeIcon(ArrowUpRight01Icon, "ArrowUpRight")
