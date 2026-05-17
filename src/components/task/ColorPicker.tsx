import { MORANDI_PALETTE } from "../../lib/constants";
import { colorIntToHex } from "../../lib/date-utils";

interface Props {
  selectedColor: number;
  onSelect: (color: number) => void;
}

export default function ColorPicker({ selectedColor, onSelect }: Props) {
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        overflowX: "auto",
        padding: "12px 0 4px",
      }}
    >
      {MORANDI_PALETTE.map((color) => {
        const isSelected = selectedColor === color;
        return (
          <div
            key={color}
            onClick={() => onSelect(color)}
            style={{
              minWidth: 32,
              height: 32,
              borderRadius: "50%",
              backgroundColor: colorIntToHex(color),
              cursor: "pointer",
              border: isSelected ? `3px solid var(--tf-text)` : "3px solid transparent",
              boxSizing: "border-box",
              flexShrink: 0,
              transition: "border-color 0.15s",
            }}
          />
        );
      })}
    </div>
  );
}
