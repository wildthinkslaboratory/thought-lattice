import styles from "./MainToolbar.module.css";

export default function MainToolbar() {
  return (
    <header className={styles.toolbar}>
      <span className={styles.appTitle}>Thought Lattice</span>

      <nav className={styles.menu}>
        <button type="button">File</button>
        <button type="button">Edit</button>
        <button type="button">View</button>
      </nav>
    </header>
  );
}
