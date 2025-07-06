import { create } from 'twrnc';

// Create the customized version with our theme colors
const tw = create({
  theme: {
    extend: {
      colors: {
        primary: '#ffffff',
        secondary: '#f0f0f0',
        accent: '#007bff',
        neutral: '#6c757d',
        text: '#212529',
        'text-faded': '#6c757d',
        hover: '#e9ecef',
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
      },
    },
  },
});

export default tw;
