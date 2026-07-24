export type AuditTheme = "entry" | "elite" | "special";

type AuditBackgroundProps = {
  theme: AuditTheme;
};

/** Decorative layer only — audit content remains a sibling above this component. */
export function AuditBackground({ theme }: AuditBackgroundProps) {
  return (
    <div className="audit-background" data-theme={theme} aria-hidden="true">
      <div className="audit-background__base" />
      <div className="audit-background__glow audit-background__glow--one" />
      <div className="audit-background__glow audit-background__glow--two" />
      <div className="audit-background__glow audit-background__glow--three" />
      <div className="audit-background__ribbon audit-background__ribbon--one" />
      <div className="audit-background__ribbon audit-background__ribbon--two" />
      <svg className="audit-background__lines" viewBox="0 0 1600 1000" preserveAspectRatio="none" focusable="false">
        <ellipse cx="1240" cy="280" rx="470" ry="210" />
        <ellipse cx="1280" cy="300" rx="600" ry="290" />
        <ellipse cx="1260" cy="310" rx="735" ry="380" />
      </svg>
      <div className="audit-background__haze" />
      <div className="audit-background__overlay" />
    </div>
  );
}
