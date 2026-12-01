/** @studio-id 6bz4d8r59t7a6cte */
// A fixture for the map: a small view tuned with DialKit, so the Prototypes map can show the panel live.
import { useDialKit } from '@module/dialkit';
import styles from './card.module.css';

export default function DialKitView() {
  const card = useDialKit('Card', {
    radius: [12, 0, 32, 1],
    padding: [24, 8, 48, 1],
    shadow: true,
  });
  return (
    <main className={styles.page}>
      <form
        className={styles.card}
        style={{
          borderRadius: card.radius,
          padding: card.padding,
          boxShadow: card.shadow ? '0 12px 32px rgb(0 0 0 / 0.12)' : 'none',
        }}
        onSubmit={e => e.preventDefault()}
      >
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
