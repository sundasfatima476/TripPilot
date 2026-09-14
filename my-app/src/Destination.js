import React from 'react';
import './App.css';
import { Link } from 'react-router-dom';
const Destination = ({ image, title, description }) => {
    return (
        <div className="card">
            <img src={image} alt={title} />
            <div className="card-info">
                <h3>{title}</h3>
                <p>{description}</p>
                <br />
         <Link 
  to='/offerdetails' 
  state={{ selectedCity: title.toLowerCase() }}
  className="card-btn"
>
  Show More
</Link>
            </div>
        </div>
    );
};

export default Destination;