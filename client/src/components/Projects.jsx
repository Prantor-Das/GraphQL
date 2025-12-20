import Spinner from './Spinner';
import { useQuery } from '@apollo/client/react';
import ProjectCard from './ProjectCard';
import ErrorBoundary from './ErrorBoundary';
import { GET_PROJECTS } from '../queries/projectQueries';

export default function Projects() {
  const { loading, error, data } = useQuery(GET_PROJECTS);

  if (loading) return <Spinner />;
  if (error) return <div className='alert alert-danger'>Something Went Wrong: {error.message}</div>;

  return (
    <>
      <h2 className='mb-3'>Projects</h2>
      {data.projects.length > 0 ? (
        <div className='row g-3'>
          {data.projects.map((project) => (
            <div key={project.id} className='col-12 col-md-6 col-lg-4'>
              <ErrorBoundary>
                <ProjectCard project={project} />
              </ErrorBoundary>
            </div>
          ))}
        </div>
      ) : (
        <div className='alert alert-info'>
          No projects found. Add a project to get started!
        </div>
      )}
    </>
  );
}
