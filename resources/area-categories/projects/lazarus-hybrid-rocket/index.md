---
title: "Lazarus: Hybrid Transonic Rocket"
summary: "Leading a four-person team through the design, simulation, fabrication, launch, and recovery of a dual-deployment hybrid rocket."
cover: images/01-lazarus-hybrid-rocket.png
coverAlt: "Lazarus hybrid rocket"
coverFit: contain
badges: ["rocketry","simulation","team leadership"]
updated: 2026-09-07
organization: "Southlake Carroll Rockets"
role: "Team Lead"
period: "November 2021 – April 2022"
subtitle: "A dual deployment COTS hybrid transonic rocket."
---

![Lazarus hybrid rocket](./images/01-lazarus-hybrid-rocket.png)

## Background

During my senior year of high school in 2021-2022, I had the opportunity to lead a team of four in the research and development of a hybrid rocket with the objective of reaching transonic velocity.

With minimal assistance from teachers, I mentored team members to research and design avionics, airframe, recovery, flight dynamics, and simulation systems.

Our rocket, named Lazarus, successfully launched after 6 months of development, achieved transonic velocity, and was safely recovered.

![Avionics camera view at approximately 8000 feet](./images/02-avionics-camera-view-at-approximately-8000-feet.png)

*Taken from the avionics bay at ~8,000 feet.*

## Flight simulation

Most of the flight dynamics were calculated using the flight simulation application RockSim.  We used RockSim to characterize our rocket designs. Elements like fin and airframe shape, size, and length, as well as mass distribution, changed a lot early on during the development of the rocket.

RockSim helped us narrow down and eliminate designs by determining if our rocket was too heavy or too unstable. It also helped us determine the expected apogee, and range, and simulate those parameters changing based on weather effects.

We started off with designs purely in RockSim, and, after about three months of development and research, we determined a design that we liked, ordered parts, and started to fabricate the rocket.

After doing a lot of research, we determined that a stability caliber between 2 and 3 would work best. We also determined that the stability margin would change during flight quite significantly, as for a hybrid engine, the oxidizer weight would be ejected from the middle-end of the rocket, shifting the center of mass, and changing our stability margin. We made sure to keep this in mind during our simulation phase.

![RockSim rocket design and flight simulation](./images/03-rocksim-rocket-design-and-flight-simulation.png)

### Mathematical flight model

Before the research and development of Lazarus, we built a mathematical flight profile using Google Sheets. The flight profile was a 2-degree of freedom profile and simulated expected apogee and range based on weather effects, rocket composition, drag, motor impulse, and parachute operation.

The 2-D flight profile used Kinematics to calculate the flight trajectory.

The profile actually predicted the flight of Lazarus quite well. The apogee and max speed of Lazarus's flight were about ~8600 feet and 0.86 mach respectively, and the 2-d flight profile predicted an apogee of 8061 feet with a max speed of 0.88 mach respectively.

![Two-dimensional flight profile](./images/04-two-dimensional-flight-profile.png)

![Flight profile simulation results](./images/05-flight-profile-simulation-results.png)

## Motor selection

The motor we used for Lazarus was a HyperTEK hybrid rocket motor with a 1685 cubic centimeter tank, L550 fuel grain, and the RG L fixed orifice injector bell. This specific motor configuration had an impulse of 3095 Ns, and a burn time of 5.6 seconds.  The oxidizer was nitrous oxide, and the fuel was a thermoplastic.

This specific motor configuration was chosen after running multiple simulations with multiple motor configurations and rocket builds.

A common trend with the research and design phase of this project was just to try an idea in the RockSim simulation and see if it performed well or not. Do that multiple times while adding new design considerations and refining current ones, and you will eventually get a refined design that performs well and meets your objective.

While we did not build our rocket motor, we still needed to know how it would perform and change dynamically in flight. In our rocket design, we had to account for things like the changing center of gravity, as the oxidizer was transferred from the tank and ignited in the fuel grain (as previously mentioned a few paragraphs above).

![HyperTEK hybrid motor CAD model](./images/06-hypertek-hybrid-motor-cad-model.png)

*CAD model of the HyperTEK hybrid motor that was used on Lazarus*

## Avionics and design decisions

The challenging part of building a transonic hybrid rocket is figuring out what kind of problems you need to solve, and if you are asking the right questions.

How straight do our fins need to be?  Will the airframe survive transonic velocities? How do we know if the avionics bay can survive the stresses during chute opening?

The key to success in an unfamiliar engineering problem is to approach every element of the problem with a clean mindset and determine a solution, if a solution is even required, with a first-principles mindset.

For example, I had a pretty eye-opening experience while initially designing the avionics bay. How should I secure the batteries for the flight electronics? Can I just tape them or zip-tie them? I initially thought, "Oh I'm sure tape would work fine", but you have to really make sure, it's a rocket. Approaching the question with a first principles mindset revealed the answer pretty quickly.

What kind of forces do the batteries experience during launch? Well, from the flight profile and RockSim, about 7g's of acceleration is experienced during launch.  A 9v battery weighs about  40 grams, and using Newton's second law of motion we can easily calculate that the force exerted on the battery would be a small 0.7 lbf. So yes, you probably could tape the batteries in the avionics bay, especially if they were resting on a solid surface. Should you? Probably not (we didn't).

If that 40-gram battery was instead a 450-gram payload resting in the nosecone, above the parachute bay, then you would not be able to use tape to secure it, as it would experience ~7 pounds of force during launch, and would break through the tape and shoot down into the parachute bay, changing the stability of the rocket and making it unstable.  This actually happened on the first rocket that I built during my junior year of high school, and after that, I swore that I would approach every problem with a first-principles mindset.

![Avionics bay with redundant flight computers and camera](./images/07-avionics-bay-with-redundant-flight-computers-and-camera.png)

*Picture of the avionics bay, which includes two flight computers and a digital camera.*

The avionics bay was probably the coolest part of the rocket in my opinion. I had a lot of fun building it, and I enjoyed making it robust and functional. Lazarus used two MissleWorks RRC3 flight computers, both with dual deployment capability. They were set up in a redundant dual-deployment configuration. This was the safest way to set up our avionics system, if one computer failed, or if one deployment charge was not enough to deploy the main or drogue parachute, then the second flight computer would handle the error.  We also had a digital camera that wrote to an SD card that recorded the entire launch.

In addition, there was a steel threaded rod down the middle that was connected to two metal U-bolts on either end of the avionics bay. This steel rod was more than strong enough to take the load of the parachute deployment.

The avionics bay was one of the first main components of the rocket that was constructed, as we had finished the design and knew it would not change. (Unlike the fins, which were created last.)

## Fabrication and validation

After the research and development phase of the project, building the rocket was quite fun. However, problems were still encountered.

![Cutting fiberglass airframe tubes](./images/08-cutting-fiberglass-airframe-tubes.jpg)

*Using a tile saw to cut fiberglass body tubes for the airframe.*

![Cataloging rocket components](./images/09-cataloging-rocket-components.jpg)

*Cataloging all parts and updating dimensions and weights in the simulation.*

After all the parts arrived and we finished fabricating anything we needed to, bulkheads, centering rings, motor casings, and the avionics bay, we decided to fully "assemble" the rocket, without gluing anything, in order to determine the center of gravity to make sure it agreed with the simulation.  We waited to fabricate the fins until we were sure everything was correct.

The process we used for determining the center of gravity was quite simple. We attempted to balance the rocket horizontally on a fulcrum point, adding any extra weight (in the form of lead weights attached to strings) we needed, such as the fuel mass, glue mass, and fin mass, and once that point was found, we measured the distance to that point from the nosecone. That distance was where the center of gravity was located on our rocket. Once we did this, we found out that our measured center of gravity did not agree with the center of gravity from the RockSim simulation.

We spent two days trying to figure out the problem. We re-weighed everything, measured every component to make sure it was in the correct position, and even re-created the rocket in a new simulation software. It was only after we calculated the entire center of gravity by hand we realized the simulation was incorrect. There was a mass distribution setting we missed while configuring the body tubes in our simulation, which incorrectly calculated the center of gravity.

This problem taught me to not blindly assume how a program functions, such as RockSim, and to fully read the documentation and understand what is going on behind the scenes. It also taught me that running hand calculations to check your simulations, in addition to using multiple simulation programs, is important.

![Rocket assembly for center of gravity measurement](./images/10-rocket-assembly-for-center-of-gravity-measurement.jpg)

*A picture of the fore-end of the rocket, fully assembled without glue to determine the center of gravity.*

Once we verified our rocket composition with our simulation, we fabricated the fins, cut the fin slots in our outside airframe, and glued all parts together.

## Recovery testing

We also tested any system that we could test, such as the redundant dual deployment setup for the altimeters, first using a crude self-made vacuum chamber, as well as simulation software provided by MissleWorks.

Another system we tested was the parachute system. Below is a video of a parachute packing test my brother and I did. From the video, it does not look like much of a success, but if you look closely, the main parachute comes out of the bag quite easily when it hits the ground. The test we did before used a separate packing method and the entire parachute system became terribly tangled, which is why doing simple tests on these systems is important.

<video src="/media/projects/lazarus/parachute-test.mp4" width="1280" height="720" controls playsinline preload="metadata" aria-label="Parachute packing test" style="width:100%;height:auto"></video>

*Testing the main parachute packing method to ensure smooth deployment.*

![Cutting fin slots with a 3D printed guide](./images/12-cutting-fin-slots-with-a-3d-printed-guide.jpg)

*My brother and I cutting the fin slots using a 3D printed guide.*

## Launch Day

After months of research, problem solving, development, and fabrication, Lazarus was complete, and launch day came.

After having our rocket and flight readiness review checked by a range safety officer, we loaded our four parachute deployment charges, and our rocket was taken to the pad for liftoff.

![Lazarus team on launch day](./images/13-lazarus-team-on-launch-day.png)

*The Lazarus team. From right to left, Kempton Burton (TAMU MechE), Rocklin Burton (TAMU ElecE), Jeb Bradford (UA Business), and Max Kleespies (TAMU MechE).*

The launch could have not gone any better. A perfect flight occurred, reaching our objective of transonic velocity, and safely recovering the rocket (in one piece!).

This project taught me a lot about engineering, problem-solving, and leadership, and inspired me to continue to pursue my dreams of working in the aerospace industry as an engineer looking to help increase humanity's presence in space.
