import React from 'react';
import { Card, CardContent, Box, Typography, LinearProgress, Chip } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

export const KpiCard = ({
  title,
  value,
  subtext,
  icon,
  accentColor = '#6366f1',
  delta = null,
  progress = null
}) => {
  const isPositive = delta !== null && delta >= 0;

  return (
    <Card
      sx={{
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 200ms ease, border-color 200ms ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          borderColor: `${accentColor}66`
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: `linear-gradient(90deg, ${accentColor}, ${accentColor}77)`
        }
      }}
    >
      <CardContent sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            {title}
          </Typography>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: `${accentColor}22`,
              color: accentColor
            }}
          >
            {icon}
          </Box>
        </Box>

        <Typography
          variant="h4"
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: { xs: '1.65rem', sm: '1.9rem' },
            fontWeight: 800,
            letterSpacing: '-0.03em'
          }}
        >
          {value}
        </Typography>

        {progress !== null && (
          <LinearProgress
            variant="determinate"
            value={Math.min(100, Math.max(0, progress))}
            sx={{
              height: 5,
              borderRadius: 999,
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 999,
                backgroundColor: accentColor
              }
            }}
          />
        )}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 0.75,
            mt: 'auto'
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {subtext}
          </Typography>

          {delta !== null && (
            <Chip
              size="small"
              icon={isPositive ? <TrendingUp sx={{ fontSize: 14 }} /> : <TrendingDown sx={{ fontSize: 14 }} />}
              label={`${isPositive ? '+' : ''}${delta}%`}
              sx={{
                height: 22,
                fontSize: '0.7rem',
                fontWeight: 700,
                fontFamily: "'JetBrains Mono', monospace",
                backgroundColor: isPositive
                  ? 'rgba(16, 185, 129, 0.14)'
                  : 'rgba(244, 63, 94, 0.14)',
                color: isPositive ? '#34d399' : '#fb7185',
                '& .MuiChip-icon': { color: 'inherit' }
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};
