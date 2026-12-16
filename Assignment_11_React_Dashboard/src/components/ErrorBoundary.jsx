import React from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import { WarningAmber, Refresh } from '@mui/icons-material';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('OrderFlow ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
          <Paper sx={{ p: 4, maxWidth: 480, textAlign: 'center', borderRadius: 4 }}>
            <WarningAmber color="error" sx={{ fontSize: 46, mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Dashboard Render Error
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              {this.state.error?.toString() || 'An unexpected rendering issue occurred.'}
            </Typography>
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={() => window.location.reload()}
            >
              Reload Dashboard
            </Button>
          </Paper>
        </Box>
      );
    }
    return this.props.children;
  }
}
