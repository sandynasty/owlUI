"use client";

import {
  ColorSelector,
  ColorSelectorItem,
  ColorSelectorLabel,
  ColorSelectorList,
} from "@/components/motion/color-selector";

export function ColorSelectorPreview() {
  return (
    <ColorSelector defaultValue="blue" name="accent">
      <ColorSelectorLabel>Accent</ColorSelectorLabel>
      <ColorSelectorList>
        <ColorSelectorItem value="blue" color="#055193" label="Blue" />
        <ColorSelectorItem value="cyan" color="#055193" label="Cyan" />
        <ColorSelectorItem value="pink" color="#fe3c40" label="Pink" />
        <ColorSelectorItem value="red" color="#fe3c40" label="Red" />
        <ColorSelectorItem value="orange" color="#fda26c" label="Orange" />
        <ColorSelectorItem value="amber" color="#fda26c" label="Amber" />
        <ColorSelectorItem value="green" color="#11a96a" label="Green" />
        <ColorSelectorItem value="teal" color="#11a96a" label="Teal" />
      </ColorSelectorList>
    </ColorSelector>
  );
}
