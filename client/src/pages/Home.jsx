import { Suspense, lazy } from 'react';
import Clients from '../components/Clients';
import Projects from '../components/Projects';

// Lazy load modal components since they're not immediately needed
const AddClientModal = lazy(() => import('../components/AddClientModal'));
const AddProjectModal = lazy(() => import('../components/AddProjectModal'));

export default function Home() {
  return (
    <div className='container-fluid px-3'>
      <div className='row mb-4'>
        <div className='col-12'>
          <div className='d-flex flex-column flex-sm-row gap-3 justify-content-start'>
            <Suspense fallback={<div className="btn btn-secondary disabled">Loading...</div>}>
              <AddClientModal />
              <AddProjectModal />
            </Suspense>
          </div>
        </div>
      </div>
      
      <div className='row'>
        <div className='col-12'>
          <Projects />
        </div>
      </div>
      
      <hr className='my-4' />
      
      <div className='row'>
        <div className='col-12'>
          <Clients />
        </div>
      </div>
    </div>
  );
}
