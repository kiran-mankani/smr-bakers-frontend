import { Text, type TextProps } from "react-native";
import { colors, typography, type TypographyVariant } from "@/theme";

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: "left" | "center" | "right";
  muted?: boolean;
}

export function AppText({ variant = "body", color, align, muted, style, ...rest }: AppTextProps) {
  return (
    <Text
      style={[
        typography[variant],
        { color: color ?? (muted ? colors.textSecondary : colors.text), textAlign: align },
        style,
      ]}
      {...rest}
    />
  );
}
