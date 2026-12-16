import React from 'react';
import { Box } from '@mui/material';
import { getStatusMeta } from '../utils/statusConfig';

/**
 * Colored status indicator pill with luminous status dot:
 * ● Completed (Emerald) | ● Processing (Blue) | ● Pending (Amber) | ● Cancelled (Rose)
 */
export const StatusBadge = ({ status, size = 'medium', onClick = null }) => {
  const meta = getStatusMeta(status);
  const isSmall = size === 'small';

  return (
    <Box
      component={onClick ? 'button' : 'span'}
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? '6px' : '7px',
        px: isSmall ? 1.1 : 1.35,
        py: isSmall ? 0.35 : 0.45,
        borderRadius: '999px',
        fontSize: isSmall ? '0.72rem' : '0.775rem',
        fontWeight: 700,
        lineHeight: 1.1,
        color: meta.color,
        backgroundColor: meta.bg,
        border: `1px solid ${meta.border}`,
        cursor: onClick ? 'pointer' : 'default',
        fontFamily: 'inherit',
        whiteSpace: 'nowrap',
        transition: 'all 150ms ease',
        ...(onClick && {
          '&:hover': {
            filter: 'brightness(1.12)',
            transform: 'translateY(-1px)'
          }
        })
      }}
    >
      <Box
        component="span"
        sx={{
          width: isSmall ? 7 : 8,
          height: isSmall ? 7 : 8,
          borderRadius: '50%',
          backgroundColor: meta.color,
          boxShadow: `0 0 8px ${meta.color}`,
          flexShrink: 0
        }}
      />
      <span>{meta.label}</span>
    </Box>
  );
};
