import {
  Plus,
  Edit,
  Trash2
} from "lucide-react";

import { NavLink } from "react-router";

import Header from "../../components/learningGround/Header";
import Footer from "../../components/learningGround/Footer";


function JobAdminPanel() {

  const jobAdminOptions = [

    {
      id: "create",

      title: "Create Job",

      description:
        "Create a new job opportunity and configure its eligibility, application details, and requirements.",

      icon: Plus,

      color: "btn-success",

      bgColor: "bg-success/10",

      route: "/admin/create/jobs"
    },


    {
      id: "update",

      title: "Update Job",

      description:
        "Edit existing job details, requirements, eligibility criteria, deadlines, and application settings.",

      icon: Edit,

      color: "btn-warning",

      bgColor: "bg-warning/10",

      route: "/admin/update/jobs"
    },


    {
      id: "delete",

      title: "Delete Job",

      description:
        "Remove jobs from the platform and manage job listings that are no longer required.",

      icon: Trash2,

      color: "btn-error",

      bgColor: "bg-error/10",

      route: "/admin/delete/jobs"
    }

  ];


  return (

    <div className="min-h-screen flex flex-col">

      {/* HEADER */}

      <Header />


      {/* MAIN */}

      <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">

        <div className="container mx-auto px-4 py-8">


          {/* HEADER */}

          <div className="text-center mb-12">

            <h1 className="text-4xl font-bold mb-4">

              Job Admin Panel

            </h1>

            <p className="text-gray-300 text-lg">

              Manage job opportunities on your platform

            </p>

          </div>


          {/* GRID */}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">

            {jobAdminOptions.map((option) => {

              const IconComponent =
                option.icon;


              return (

                <div
                  key={option.id}
                  className="
                    card
                    bg-white/10
                    backdrop-blur-lg
                    border
                    border-white/20
                    shadow-xl
                    hover:shadow-2xl
                    hover:scale-[1.02]
                    transition-all
                    duration-300
                  "
                >

                  <div className="card-body items-center text-center p-8">


                    {/* ICON */}

                    <div
                      className={`
                        ${option.bgColor}
                        p-4
                        rounded-full
                        mb-4
                      `}
                    >

                      <IconComponent
                        size={32}
                        className="text-white"
                      />

                    </div>


                    {/* TITLE */}

                    <h2 className="card-title text-xl mb-2 text-white">

                      {option.title}

                    </h2>


                    {/* DESCRIPTION */}

                    <p className="text-gray-300 mb-6">

                      {option.description}

                    </p>


                    {/* BUTTON */}

                    <div className="card-actions">

                      <NavLink
                        to={option.route}
                        className={`
                          btn
                          ${option.color}
                          btn-wide
                        `}
                      >

                        {option.title}

                      </NavLink>

                    </div>


                  </div>

                </div>

              );

            })}

          </div>

        </div>

      </div>


      {/* FOOTER */}

      <Footer />

    </div>

  );

}


export default JobAdminPanel;