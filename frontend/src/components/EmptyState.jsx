import './EmptyState.css';

const EmptyState = ({ 
  icon = '📭', 
  title = 'No data found', 
  message = 'There are no items to display', 
  action,
  actionLabel = 'Add New'
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-message">{message}</p>
      {action && (
        <button className="btn primary mt-2" onClick={action}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
