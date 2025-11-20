import React from 'react';
import '../App.css'; // Make sure your App.css has the styles below

const NotFound = () => {
  return (
    <div className="notfound-container">
      <div className="notfound-overlay">
        <h1>404 - You thought it was going to be a page here, but it's me! Dio!</h1>
        <p>Oops! The page you're looking for doesn't exist.</p>
        <button className="home-btn" onClick={() => window.location.href = '/'}>
          Go Back Home
        </button>
      </div>
    </div>
  );
};

export default NotFound;
