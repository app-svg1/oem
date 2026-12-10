/**
 * Shared components. Import from "@/components/ui".
 * Names and props are the contract the pages code against (see docs/DESIGN-SYSTEM.md).
 * SearchField and SignupForm are client components; everything else renders on the server
 * (and also works inside client components). None of these read /content directly.
 */
export { BootStripe } from "@/components/site/BootStripe";

export { Badge, type BadgeProps, type BadgeTone } from "./Badge";
export { BigWordHeader, type BigWordHeaderProps } from "./BigWordHeader";
export { Breadcrumbs, type BreadcrumbItem, type BreadcrumbsProps } from "./Breadcrumbs";
export { Button, buttonClasses, type ButtonProps, type ButtonSize, type ButtonVariant } from "./Button";
export { Chip, ChipGroup, type ChipProps } from "./Chip";
export { EmptyState, type EmptyStateProps } from "./EmptyState";
export { Eyebrow, type EyebrowProps, type Tone } from "./Eyebrow";
export { IndexList, IndexRow, type IndexListProps, type IndexRowProps } from "./IndexList";
export { JsonLd } from "./JsonLd";
export { Ledger, type LedgerItem, type LedgerProps } from "./Ledger";
export { Photo, type PhotoProps } from "./Photo";
export { PhotoPlaceholder, type PhotoPlaceholderProps } from "./PhotoPlaceholder";
export { PostCard, type PostCardProps } from "./PostCard";
export { ProCard, type ProCardProps } from "./ProCard";
export { Prose } from "./Prose";
export { RankList, RankRow, type RankRowProps } from "./RankRow";
export { Score, type ScoreProps, type ScoreSize } from "./Score";
export { SearchField, type SearchFieldProps, type SearchItem } from "./SearchField";
export { SectionHeader, type SectionAction, type SectionHeaderProps } from "./SectionHeader";
export { SignupForm, type SignupFormProps } from "./SignupForm";
export { Tile, TileGrid, type TileProps, type TileSize } from "./Tile";
export { ArrowRight, CameraIcon, CheckIcon, PhoneIcon, SearchIcon } from "./icons";
