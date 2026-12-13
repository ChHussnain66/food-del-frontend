const STEPS = ['Placed', 'Accepted', 'Preparing', 'Ready', 'PickedUp', 'OnTheWay', 'Delivered'];

export const STATUS_LABEL = {
  Placed: 'Placed',
  Accepted: 'Accepted',
  Preparing: 'Preparing',
  Ready: 'Ready for pickup',
  PickedUp: 'Picked up',
  OnTheWay: 'On the way',
  Delivered: 'Delivered',
  Cancelled: 'Cancelled',
};

export const ACTIVE = ['Placed', 'Accepted', 'Preparing', 'Ready', 'PickedUp', 'OnTheWay'];

// Progress bar showing where the order is
export default function StatusSteps({ status }) {
  if (status === 'Cancelled') return <div className="badge red">This order was cancelled</div>;
  const index = STEPS.indexOf(status);
  return (
    <div className="steps">
      {STEPS.map((s, i) => (
        <div key={s} className={`step ${i <= index ? 'done' : ''} ${i === index ? 'current' : ''}`}>
          <span className="dot">{i < index ? '✓' : i + 1}</span>
          <span>{STATUS_LABEL[s]}</span>
        </div>
      ))}
    </div>
  );
}

export function StatusBadge({ status }) {
  const color = status === 'Delivered' ? 'green' : status === 'Cancelled' ? 'red' : 'orange';
  return <span className={`badge ${color}`}>{STATUS_LABEL[status]}</span>;
}
