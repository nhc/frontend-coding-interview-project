import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type SortOption = {
  value: string
  label: string
}

type VideoSortProps = {
  sortBy: string
  sortOrder: "asc" | "desc"
  onSortChange: (sortBy: string, sortOrder: "asc" | "desc") => void
}

const sortOptions: SortOption[] = [
  { value: "publishedAt", label: "Published Date" },
  { value: "views", label: "Views" },
  { value: "duration", label: "Duration" },
]

export const VideoSort = ({
  sortBy,
  sortOrder,
  onSortChange,
}: VideoSortProps) => {
  const handleSortByChange = (value: string) => {
    onSortChange(value, sortOrder)
  }

  const handleSortOrderChange = (value: string) => {
    onSortChange(sortBy, value as "asc" | "desc")
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-gray-700">Sort by:</span>

      <Select value={sortBy} onValueChange={handleSortByChange}>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sortOptions.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={sortOrder} onValueChange={handleSortOrderChange}>
        <SelectTrigger className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="desc">Descending</SelectItem>
          <SelectItem value="asc">Ascending</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
