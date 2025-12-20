import { FaTrash } from 'react-icons/fa';
import { useMutation } from '@apollo/client/react';
import { DELETE_CLIENT } from '../mutations/clientMutations';
import { GET_CLIENTS } from '../queries/clientQueries';
import { GET_PROJECTS } from '../queries/projectQueries';

export default function ClientRow({ client }) {
  const [deleteClient] = useMutation(DELETE_CLIENT, {
    refetchQueries: [{ query: GET_CLIENTS }, { query: GET_PROJECTS }],
  });

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      deleteClient({
        variables: { id: client.id }
      });
    }
  };

  return (
    <tr>
      <td>
        <div>
          <strong>{client.name}</strong>
          <div className='d-md-none text-muted small'>
            {client.email} • {client.phone}
          </div>
        </div>
      </td>
      <td className='d-none d-md-table-cell'>{client.email}</td>
      <td className='d-none d-sm-table-cell'>{client.phone}</td>
      <td>
        <button 
          className='btn btn-danger btn-sm' 
          onClick={handleDelete}
          title='Delete client'
        >
          <FaTrash />
        </button>
      </td>
    </tr>
  );
}
