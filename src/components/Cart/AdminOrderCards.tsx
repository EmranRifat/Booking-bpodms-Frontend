import { Card, CardBody, CardHeader } from "@heroui/react";
import React from "react";

const AdminOrderCards = () => {
  return (
    <div className="container mx-auto ">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">


        <Card className=" bg-secondary-100 flex flex-row items-center">
          <div className="flex-1">
            <CardHeader className="pb-0 pt-2 px-4 flex-col items-start">
              <p className="text-tiny uppercase font-bold">BD post admin</p>
              <small className="text-default-500">12 Tracks</small>
              <h4 className="font-bold text-large">Total Orders: 5600</h4>
            </CardHeader>
            <CardBody className="overflow-visible py-2">
              {/* Image component can be uncommented and used here */}
            </CardBody>
          </div>

        </Card>



        <Card className=" bg-primary-100 py-4 ">
          <CardHeader className="pb-0 pt-2 px-4 flex-col items-start">
            <p className="text-tiny uppercase font-bold">BD post admin</p>
            <small className="text-default-500">12 Tracks</small>
            <h4 className="font-bold text-large">Total Posts :12000</h4>
          </CardHeader>
          <CardBody className="overflow-visible py-2">
            {/* Image component can be uncommented and used here */}
          </CardBody>
        </Card>

        <Card style={{ backgroundColor: "wheat" }} className="py-4">
          <CardHeader className="pb-0 pt-2 px-4 flex-col items-start">
            <p className="text-tiny uppercase font-bold">BD post admin</p>
            <small className="text-default-500">12 Tracks</small>
            <h4 className="font-bold text-large">Payments Total: 100000 </h4>
          </CardHeader>
          <CardBody className="overflow-visible py-2">
            {/* Image component can be uncommented and used here */}
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default AdminOrderCards;
