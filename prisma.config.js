export default {
  datasource: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgrespassword@localhost:5433/agent_tickets_db',
  },
};
