/** @studio-id gpzg2018ad4vwcx3 */
/** @lofi */
// A fixture for the map: a small view drawn lofi, so the Prototypes map can show lofi live.
import styles from './card.module.css';

export default function LofiView() {
  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={e => e.preventDefault()}>
        <h1>Invite your team</h1>
        <p>They can open every prototype and leave notes on the canvas.</p>
        <label>
          Email
          <input type='email' placeholder='name@company.com' />
        </label>
        <button type='submit'>Send invite</button>
      </form>
    </main>
  );
}
