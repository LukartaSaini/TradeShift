import React from 'react';

function Hero() {
    return ( 
   <section className="container-fluid" id="supportHero">
<div className=" p-3 pt-5 " id="supportWrapper">
<h5>Support Portal</h5>
<a href="">Track Tickets</a>
</div>
<div className="row p-5 m-3 " >

<div className="col-6 p-3 ">
<h2 className='fs-3 '>Search for an answer or browse help topics to create a ticket</h2>

<input placeholder="Eg. how do I activate F&0" className='fs-5'/><br/>
<a href="" className='p-3 ' style={{lineHeight:"45px"}} >Track account opening</a>
<a href="" className='p-3' style={{lineHeight:"45px"}} >Track segment activation</a>
<a href="" className='p-3' style={{lineHeight:"45px"}} >Intraday margins</a><br/>
<a href="" className='p-3' style={{lineHeight:"45px"}} >Kite user manual</a>
</div>
<div className="col-6 p-5 ">
<h1 className='fs-3' style={{lineHeight:"30px"}}>Featured</h1>
<ol><li><a href="">Current Takeovers and Delisting - January 2024</a></li>
<li><a href="">Latest Intraday leverages - MIS & Co</a>
</li></ol>
</div>

</div>

</section>


    );
}

export default Hero;