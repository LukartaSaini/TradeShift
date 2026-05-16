import React from "react";

function Team() {
  return (
    <div className="container">
      <div className="row p-5  mt-5 border-top">
        <h1 className="fs-4 text-center  mt-5">Our Founder</h1>
      </div>

      <div
        className="row p-3  text-muted "
        style={{ lineHeight: "1.8", fontSize: "1.2em" }}
      >
        <div className="col-6 p-5 text-center">
          <img href="" alt="radha" style={{borderRadius:"50%",width:"60%"}}></img>
          <h4 className="mt-5">Lukarta Saini</h4>
          <h6>Developer</h6>
        </div>
        <div className="col-6 p-5">
          <p>
            Lukarta Saini developed TradeShift as a full-stack MERN project to
            demonstrate practical implementation of fintech concepts and modern
            web technologies. </p>
          <p>  The platform is designed to be secure, scalable,
            and user-friendly, simulating real-world stock trading
            functionalities.</p> 
            <p>Through TradeShift, he aims to apply theoretical
            knowledge to real-world scenarios while strengthening his expertise
            in building efficient and performance-driven web applications.
          </p>
          <p>Connent on <a href="" style={{textDecoration:"none"}}>GitHub  </a> / <a href="" style={{textDecoration:"none"}}>LinkedIn</a></p>
        </div>
      </div>
    </div>
  );
}

export default Team;
