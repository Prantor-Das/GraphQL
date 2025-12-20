import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Header from './components/Header';
import { ApolloProvider } from '@apollo/client/react';
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import Spinner from './components/Spinner';

// Lazy load components for code splitting
const Home = lazy(() => import('./pages/Home'));
const Project = lazy(() => import('./pages/Project'));
const NotFound = lazy(() => import('./pages/NotFound'));

const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        clients: {
          merge(_, incoming) {
            return incoming;
          },
        },
        projects: {
          merge(_, incoming) {
            return incoming;
          },
        },
      },
    },
  },
});

const httpLink = createHttpLink({
  uri: 'http://localhost:5001/graphql',
});

const client = new ApolloClient({
  link: httpLink,
  cache,
});

function App() {
  return (
    <>
      <ApolloProvider client={client}>
        <Router>
          <Header />
          <main>
            <Suspense fallback={<div className="container mt-4"><Spinner /></div>}>
              <Routes>
                <Route path='/' element={<Home />} />
                <Route path='/projects/:id' element={<Project />} />
                <Route path='*' element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
        </Router>
      </ApolloProvider>
    </>
  );
}

export default App;
