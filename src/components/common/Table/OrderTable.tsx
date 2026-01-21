import React, { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Order } from "@/lib/store/order/types";

interface OrderTableData {
  order_id: string;
  recipient: string;
  weight: string;
  service_name: string;
  updated_at: string;
  service_cost: string;
  barcode: string;
  created_at: string;
  cost: string;
}

export default function OrderTable({ orders }: { orders: Order[] }) {

  const ordersData: OrderTableData[] = useMemo(() => {
    let data: OrderTableData[] = [];
    orders.forEach((order) => {
      // console.log(10, order);
      order.items.forEach((item) => {
        const order_post = item.post;
        const orderData: OrderTableData = {
          order_id: `${order.id}`,
          recipient: `${order_post.recipient?.name}`,
          weight: `${order_post.weight}`,
          service_name: order_post.service_name || "N/A",
          updated_at: order_post.updated_at,
          service_cost: `${order_post.service_cost}`,
          barcode: order_post.barcode || "N/A",
          created_at: new Date(order_post.created_at).toLocaleString(),
          cost: `${order_post.total_cost}`,
        };
        data.push(orderData);
      });
    });
    return data;
  }, [orders]);

  const columns = [
    {
      header: "Order ID",
      accessorKey: "order_id",
    },
    {
      header: "Recipient",
      accessorKey: "recipient",
    },
    {
      header: "Weight",
      accessorKey: "weight",
    },
    {
      header: "Service Name",
      accessorKey: "service_name",
    },
    {
      header: "Cost",
      accessorKey: "cost",
    },
    {
      header: "Barcode",
      accessorKey: "barcode",
    },
    {
      header: "Created At",
      accessorKey: "created_at",
    },
  ];

  const table = useReactTable({
    data: ordersData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });


  return (
    <div className="p-2 w3-container" style={{ color: "black" }}>

      <table className="w3-table-all" >
        <thead className="text-xl">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id}>
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}
