/**
 * Shared components, rebuilt from the Stitch exports in /design. Import from "@/components/ui".
 * SearchField and SignupForm are client components; everything else renders on the server
 * (and also works inside client components). None of these read /content directly.
 * See /components for every component in its states.
 */
export { BootStripe } from "@/components/site/BootStripe";

export { Badge, type BadgeProps, type BadgeTone } from "./Badge";
export { BigWordHeader, type BigWordHeaderProps } from "./BigWordHeader";
export { Breadcrumbs, type BreadcrumbItem, type BreadcrumbsProps } from "./Breadcrumbs";
export { Button, buttonClasses, type ButtonProps, type ButtonSize, type ButtonVariant } from "./Button";
export { Chip, ChipGroup, type ChipProps } from "./Chip";
export { EmptyState, type EmptyStateProps } from "./EmptyState";
export { FlowButton, type FlowButtonProps } from "./flow-button";
export { FeaturedCard, FeaturedCards, type FeaturedCardProps } from "./FeaturedCard";
export { IndexList, IndexRow, ListHeader, type IndexListProps, type IndexRowProps, type ListHeaderProps } from "./IndexRow";
export { JsonLd } from "./JsonLd";
export { Ledger, type LedgerItem, type LedgerProps } from "./Ledger";
export { Photo, type PhotoProps } from "./Photo";
export { PhotoPair, type PhotoPairProps, type PhotoPairSide } from "./PhotoPair";
export { PhotoPlaceholder, type PhotoPlaceholderProps } from "./PhotoPlaceholder";
export { ProductLineup, type ProductLineupProps } from "./ProductLineup";
export { PostCard, type PostCardProps } from "./PostCard";
export { ProblemList, type ProblemItem, type ProblemListProps } from "./ProblemList";
export { ProCard, ProGrid, type ProCardProps } from "./ProCard";
export { Prose } from "./Prose";
export { ProductRankRow, RankList, RankRow, type ProductRankRowProps, type RankRowProps } from "./RankRow";
export { Score, type ScoreProps, type ScoreSize } from "./Score";
export { ScoreChip, type ScoreChipProps, type ScoreChipSize } from "./ScoreChip";
export { SearchField, type SearchFieldProps, type SearchItem } from "./SearchField";
export { SectionHeader, type SectionAction, type SectionHeaderProps } from "./SectionHeader";
export { ShortAnswer, type ShortAnswerProps } from "./ShortAnswer";
export { SignupForm, type SignupFormProps } from "./SignupForm";
export { Tile, TileGrid, type TileProps } from "./Tile";
export { testedOnly, testedScore } from "./tested";
export { Arrow, CameraIcon, CheckIcon, LocationIcon, LockIcon, PhoneIcon, SearchIcon, StarIcon } from "./icons";
