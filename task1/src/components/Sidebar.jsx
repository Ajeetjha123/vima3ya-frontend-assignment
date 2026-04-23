import styles from './Sidebar.module.css';

const SECTIONS = [
  { id: 'section-a', label: 'Section A', sub: 'Personal Info' },
  { id: 'section-b', label: 'Section B', sub: 'Contact Details' },
  { id: 'section-c', label: 'Section C', sub: 'Professional' },
  { id: 'section-d', label: 'Section D', sub: 'Preferences' },
];

const Sidebar = ({ maxSeenIndex }) => {
  const handleClick = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandMark}>◈</span>
        <span className={styles.brandText}>Form Wizard</span>
      </div>

      <div className={styles.navLabel}>Navigation</div>

      <nav className={styles.nav}>
        {SECTIONS.map((section, index) => {
          const isHighlighted = index <= maxSeenIndex;
          return (
            <button
              key={section.id}
              className={`${styles.navItem} ${isHighlighted ? styles.highlighted : ''}`}
              onClick={() => handleClick(section.id)}
              aria-label={`Go to ${section.label}`}
            >
              <span className={styles.bullet}>
                <span className={styles.bulletInner} />
              </span>
              <span className={styles.navText}>
                <span className={styles.navLabel2}>{section.label}</span>
                <span className={styles.navSub}>{section.sub}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ height: `${((maxSeenIndex + 1) / SECTIONS.length) * 100}%` }}
          />
        </div>
        <span className={styles.progressText}>
          {maxSeenIndex + 1} / {SECTIONS.length} sections
        </span>
      </div>
    </aside>
  );
};

export default Sidebar;
