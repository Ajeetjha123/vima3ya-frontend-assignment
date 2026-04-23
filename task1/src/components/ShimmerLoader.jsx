import styles from './ShimmerLoader.module.css';

const ShimmerLoader = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={`${styles.shimmer} ${styles.iconBox}`} />
          <div className={styles.headerText}>
            <div className={`${styles.shimmer} ${styles.line} ${styles.lineLg}`} />
            <div className={`${styles.shimmer} ${styles.line} ${styles.lineSm}`} />
          </div>
        </div>
        <div className={styles.rows}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className={styles.row}>
              <div className={`${styles.shimmer} ${styles.label}`} />
              <div className={`${styles.shimmer} ${styles.field}`} />
            </div>
          ))}
        </div>
        <div className={styles.footer}>
          <div className={`${styles.shimmer} ${styles.btnShimmer}`} />
          <div className={styles.status}>
            <span className={styles.dot} />
            <span>Submitting your data…</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShimmerLoader;
