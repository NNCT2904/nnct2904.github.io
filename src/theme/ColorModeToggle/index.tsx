import React from "react";
import clsx from "clsx";
import ColorModeToggle from "@theme-original/ColorModeToggle";
import type { Props } from "@theme/ColorModeToggle";
import { animateThemeIcon } from "@site/src/portfolioMotion";

export default function PortfolioColorModeToggle(props: Props) {
  return (
    <ColorModeToggle
      {...props}
      buttonClassName={clsx(props.buttonClassName, "portfolio-mode-toggle")}
      onChange={(mode: Props["value"]) => {
        props.onChange(mode);
        animateThemeIcon(mode === "dark");
      }}
    />
  );
}
