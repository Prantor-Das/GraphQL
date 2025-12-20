import { useQuery } from '@apollo/client/react';
import ClientRow from './ClientRow';
import Spinner from './Spinner';
import { GET_CLIENTS } from '../queries/clientQueries';

export default function Clients() {
  const { loading, error, data } = useQuery(GET_CLIENTS);

  if (loading) return <Spinner />;
  if (error) return <div className='alert alert-danger'>Something Went Wrong</div>;

  return (
    <>
      <h2 className='mb-3'>Clients</h2>
      {!loading && !error && (
        <>
          {data.clients.length === 0 ? (
            <div className='alert alert-info'>No clients found. Add a client to get started!</div>
          ) : (
            <div className='table-responsive'>
              <table className='table table-hover'>
                <thead className='table-dark'>
                  <tr>
                    <th>Name</th>
                    <th className='d-none d-md-table-cell'>Email</th>
                    <th className='d-none d-sm-table-cell'>Phone</th>
                    <th width='50'></th>
                  </tr>
                </thead>
                <tbody>
                  {data.clients.map((client) => (
                    <ClientRow key={client.id} client={client} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
