// The Studio styles itself, so this root layout skips the site's fonts and globals.css.
export default function StudioLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
