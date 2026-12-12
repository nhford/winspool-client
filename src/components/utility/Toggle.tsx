import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

type ToggleProps<T extends string> = {
  item: T;
  options: readonly T[];
  setItem: (value: T) => void;
  labels?: Partial<Record<T, string>>;
};

export default function Toggle<T extends string>({
  item,
  options,
  setItem,
  labels,
}: ToggleProps<T>) {
  const handleChange = (_: unknown, newValue: T | null) => {
    if (newValue != null) {
      setItem(newValue);
    }
  };

  return (
    <div className="my-2">
      <ToggleButtonGroup
        sx={{ maxWidth: "100%", "& button": { minWidth: 0, whiteSpace: "nowrap",
          px: { xs: 0.6, sm: 1.5 }, fontSize: { xs: "0.68rem", sm: "0.875rem" } } }}
        value={item || null}
        exclusive
        onChange={handleChange}
        aria-label="Platform"
      >
        {options.map((option) => (
          <ToggleButton key={option} value={option}>
            {labels?.[option] ?? option.toUpperCase()}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
}
