import { useState } from "react";
import {
  KATHMANDU_AREAS,
  ROOM_TYPES,
  WATER_SUPPLY_OPTIONS,
  PARKING_OPTIONS,
  SORT_OPTIONS,
} from "../../utils/constants.js";
import Card from "../ui/Card.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import Badge from "../ui/Badge.jsx";

const AMENITY_CHECKBOXES = [
  { key: "furnished", label: "Furnished" },
  { key: "wifi", label: "Wi-Fi" },
  { key: "attachedBathroom", label: "Attached Bathroom" },
  { key: "kitchen", label: "Kitchen" },
];

export function RoomFilters({
  searchValue,
  filters,
  activeCount,
  onSearchChange,
  onFilterChange,
  onClearFilters,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Card padding="md" className="space-y-4">
      <div className="flex items-center justify-between gap-3 md:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
        >
          <span>{mobileOpen ? "Hide Filters" : "Filters"}</span>
          {activeCount > 0 && <Badge variant="info">{activeCount}</Badge>}
        </Button>

        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            Clear Filters
          </Button>
        )}
      </div>

      <div className={mobileOpen ? "block space-y-4" : "hidden md:block space-y-4"}>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="filter-search"
            name="search"
            label="Search"
            type="search"
            placeholder="Area, landmark, or keyword..."
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
          />

          <Select
            id="filter-area"
            name="area"
            label="Kathmandu Area"
            value={filters.area}
            onChange={(event) => onFilterChange("area", event.target.value)}
            options={KATHMANDU_AREAS}
            placeholder="All areas"
          />

          <Select
            id="filter-room-type"
            name="roomType"
            label="Room Type"
            value={filters.roomType}
            onChange={(event) => onFilterChange("roomType", event.target.value)}
            options={ROOM_TYPES}
            placeholder="Any room type"
          />

          <Select
            id="filter-sort"
            name="sort"
            label="Sort By"
            value={filters.sort}
            onChange={(event) => onFilterChange("sort", event.target.value)}
            options={SORT_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="filter-min-rent"
            name="minRent"
            label="Min Rent (NPR)"
            type="number"
            min="0"
            placeholder="e.g. 5000"
            value={filters.minRent}
            onChange={(event) => onFilterChange("minRent", event.target.value)}
          />

          <Input
            id="filter-max-rent"
            name="maxRent"
            label="Max Rent (NPR)"
            type="number"
            min="0"
            placeholder="e.g. 20000"
            value={filters.maxRent}
            onChange={(event) => onFilterChange("maxRent", event.target.value)}
          />

          <Select
            id="filter-water"
            name="waterSupply"
            label="Water Supply"
            value={filters.waterSupply}
            onChange={(event) =>
              onFilterChange("waterSupply", event.target.value)
            }
            options={WATER_SUPPLY_OPTIONS}
            placeholder="Any water schedule"
          />

          <Select
            id="filter-parking"
            name="parking"
            label="Parking"
            value={filters.parking}
            onChange={(event) => onFilterChange("parking", event.target.value)}
            options={PARKING_OPTIONS}
            placeholder="Any parking"
          />
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-border sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            {AMENITY_CHECKBOXES.map((item) => (
              <label
                key={item.key}
                className="inline-flex items-center gap-2 text-sm text-ink-secondary cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={filters[item.key]}
                  onChange={(event) =>
                    onFilterChange(item.key, event.target.checked ? "true" : "")
                  }
                  className="h-4 w-4 rounded border-border-strong text-accent focus:ring-accent"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="hidden md:inline-flex"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default RoomFilters;
