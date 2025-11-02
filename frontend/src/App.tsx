import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { store } from './store';
import { Layout, Typography } from 'antd';

const { Header, Content } = Layout;
const { Title } = Typography;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Layout style={{ minHeight: '100vh' }}>
            <Header style={{ background: '#001529', padding: '0 50px' }}>
              <Title level={3} style={{ color: 'white', margin: '16px 0' }}>
                CPA Affiliate Network
              </Title>
            </Header>
            <Content style={{ padding: '50px' }}>
              <div style={{ background: '#fff', padding: 24, minHeight: 280 }}>
                <Title level={2}>Welcome to CPA Affiliate Network Platform</Title>
                <p>The platform is ready for development.</p>
              </div>
            </Content>
          </Layout>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
};

export default App;
