import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Not Started':
        return 'bg-secondary';
      case 'In Progress':
        return 'bg-warning text-dark';
      case 'Completed':
        return 'bg-success';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className='card h-100 shadow-sm'>
      <div className='card-body d-flex flex-column'>
        <div className='d-flex justify-content-between align-items-start mb-2'>
          <h5 className='card-title mb-0'>{project.name}</h5>
          <span className={`badge ${getStatusBadgeClass(project.status)}`}>
            {project.status}
          </span>
        </div>
        
        {project.client && (
          <p className='card-text text-muted small mb-2'>
            Client: {project.client.name}
          </p>
        )}
        
        {project.description && (
          <p className='card-text flex-grow-1'>
            {project.description}
          </p>
        )}
        
        <div className='mt-auto'>
          <Link 
            to={`/projects/${project.id}`} 
            className='btn btn-primary btn-sm w-100'
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
