import './Skeleton.css';

const Skeleton = ({ type = 'card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <div className="skeleton-card">
            <div className="skeleton-header"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text short"></div>
          </div>
        );
      
      case 'table-row':
        return (
          <div className="skeleton-table-row">
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell"></div>
            <div className="skeleton-cell short"></div>
          </div>
        );
      
      case 'text':
        return <div className="skeleton-text"></div>;
      
      case 'circle':
        return <div className="skeleton-circle"></div>;
      
      case 'stat-card':
        return (
          <div className="skeleton-stat-card">
            <div className="skeleton-text short"></div>
            <div className="skeleton-number"></div>
          </div>
        );
      
      default:
        return <div className="skeleton-text"></div>;
    }
  };

  return (
    <div className="skeleton-wrapper">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index}>{renderSkeleton()}</div>
      ))}
    </div>
  );
};

export default Skeleton;
