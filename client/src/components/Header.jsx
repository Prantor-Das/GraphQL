import { Link } from 'react-router-dom';
import logo from './assets/logo.png';

export default function Header() {
  return (
    <nav className='navbar navbar-expand-lg navbar-light bg-light shadow-sm mb-4'>
      <div className='container'>
        <Link className='navbar-brand d-flex align-items-center' to='/'>
          <img src={logo} alt='logo' width='30' height='30' className='me-2' />
          <span className='fw-bold'>GraphQL Client</span>
        </Link>
        
        <button 
          className='navbar-toggler' 
          type='button' 
          data-bs-toggle='collapse' 
          data-bs-target='#navbarNav'
        >
          <span className='navbar-toggler-icon'></span>
        </button>
        
        <div className='collapse navbar-collapse' id='navbarNav'>
          <ul className='navbar-nav ms-auto'>
            <li className='nav-item'>
              <Link className='nav-link' to='/'>Home</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
