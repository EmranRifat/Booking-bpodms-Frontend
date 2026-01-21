"use client"
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Input,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Chip,
    Pagination,
    Selection,
    ChipProps,
    SortDescriptor,
    useDisclosure,
    Tooltip,
    Spinner,
} from "@heroui/react";
import { SearchIcon } from "../../common/icons/SearchIcon";
import { ChevronDownIcon } from "../../common/icons/ChevronDownIcon";
import { PlusIcon } from "../../common/icons/PlusIcon";
import { Order, OrderTableData, PaginationData } from "@/lib/store/order/types";
import { Locale } from "@/dictionaries/dictionaty";
import { e_to_b } from "@/lib/utils/EnglishNumberToBengali";
import { WeightUnit, get_service_name } from "@/lib/store/service/types";
import { useRouter } from "next/navigation";
import { ServiceLocale } from "@/dictionaries/types";
import { useOrders } from "@/lib/hooks/useFetchOrders";
import Cookies from "js-cookie";


const columns = [
    { name: "ID", uid: "id", sortable: true },
    { name: "RECIPIENT", uid: "recipient", sortable: false },
    { name: "WEIGHT", uid: "weight", sortable: true },
    { name: "SERVICE", uid: "service", sortable: true },
    { name: "COST", uid: "cost" },
    { name: "PAYMENT", uid: "payment" },
    { name: "ECHALLAN", uid: "echallan" },
    { name: "ACTIONS", uid: "actions" },
];

const echallanStatusOptions = [
    { name: "Pending", uid: "pending" },
    { name: "Paid", uid: "paid" },
    { name: "Processing", uid: "processing" },
];

const paymentStatusOptions = [
    { name: "Pending", uid: "pending" },
    { name: "Ekpay Paid", uid: "ekpay_paid" },
    { name: "Bank Paid", uid: "bank_paid" },
];

function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}


const paymentStatusColorMap: Record<string, ChipProps["color"]> = {
    ekpay_paid: "success",
    pending: "warning",
    bank_paid: "primary",
};


const echallanStatusColorMap: Record<string, ChipProps["color"]> = {
    paid: "success",
    pending: "warning",
    processing: "primary",
};


const INITIAL_VISIBLE_COLUMNS = [
    "recipient",
    "weight",
    "service",
    "cost",
    "payment",
    "echallan",
    "actions",
];


interface OrderTableProps {
    orders: Order[];
    lang: Locale;
    serviceLocale: ServiceLocale;
}

export default function OrderTable({
    orders,
    lang,
    serviceLocale,
}: OrderTableProps) {
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS)
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [page, setPage] = useState(1);
    const access = Cookies.get("access") || "";

    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "age",
        direction: "ascending",
    });

    const { isOpen, onOpen, onClose } = useDisclosure();
    const {
        isFetched: is_orders_fetched,
        data: orders_state,
        error: orders_state_error,
        isLoading: orders_state_loading,
        isFetching: orders_state_fetching,
        refetch: refetch_orders,
    } = useOrders(access, rowsPerPage, page);
    const router = useRouter();


    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;

        return columns.filter((column) =>
            Array.from(visibleColumns).includes(column.uid)
        );
    }, [visibleColumns]);

    // const pages = Math.ceil(orders_state?.pagination?.total / rowsPerPage);

    const handleOrderTrack = (order_id: number) => {
        if (!order_id && order_id <= 0) return;
        router.push(`/order_tracking?order=${order_id}`);
    };

    const handleOpen = () => {
        onOpen();
    };

    const setCurrentPage = (page_number: number) => {
        setPage(page_number)
        refetch_orders();
    };
    const handleAddNewPost = () => {
        router.push("/service")
    };

    const handleOrderPrint = (order_item_id: number) => {
        router.push(`/editor?item=${order_item_id}`)
    };



    const renderCell = (order: OrderTableData, columnKey: React.Key) => {
        const cellValue = order[columnKey as keyof OrderTableData];
        switch (columnKey) {
            case "recipient":
                return (
                    <div>
                        <p>{order.recipient}</p>
                        <p className="font-sm text-default-400">
                            {order.address.length >= 10
                                ? `${order.address.slice(0, 14)}...`
                                : order.address}
                        </p>
                    </div>
                );
            case "weight":
                return (
                    <div>
                        <p>{lang == "bn" ? `${e_to_b(`${cellValue}`)}` : cellValue}</p>
                    </div>
                );
            case "cost":
                return (
                    <div>
                        <p>{lang == "bn" ? `${e_to_b(`${cellValue}`)}` : cellValue}</p>
                    </div>
                );
            case "service":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-small capitalize">
                            {get_service_name(order.service_key, serviceLocale)}
                        </p>
                        <p className="text-bold text-tiny capitalize text-default-400">
                            ({lang == "bn" ? e_to_b(`${order.weight_lower}`) : order.weight_lower} -{" "}
                            {lang == "bn" ? e_to_b(`${order.weight_upper}`) : order.weight_upper}){" "}
                            {order.weight_unit == WeightUnit["G"]
                                ? lang == "en"
                                    ? "gm"
                                    : "গ্রাম"
                                : lang == "bn"
                                    ? "কেজি"
                                    : "kg"}
                        </p>
                    </div>
                );
            case "payment":
                return (
                    <Chip
                        className="capitalize"
                        color={paymentStatusColorMap[order.payment?.toLocaleLowerCase()]}
                        size="sm"
                        variant="flat"
                    >
                        {cellValue}
                    </Chip>
                );
            case "echallan":
                return (
                    <Chip
                        className="capitalize"
                        color={echallanStatusColorMap[order.echallan?.toLocaleLowerCase()]}
                        size="sm"
                        variant="flat"
                    >
                        {cellValue}
                    </Chip>
                );
            case "actions":
                return (
                    <div className="flex gap-2">

                        <div onClick={() => handleOrderTrack(order.order_id || 0)}>
                            <Tooltip color="success" content="Track">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="#A1A1AA"
                                    className="size-6"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                                    />
                                </svg>
                            </Tooltip>
                        </div>
                        <div onClick={() => handleOrderPrint(order.order_item_id || 0)}>
                            <Tooltip color="primary" content="Print">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z" />
                                </svg>

                            </Tooltip>
                        </div>
                    </div>
                );
            default:
                return cellValue;
        }
    }


    const onRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        let rowsPerPage = Number(e.target.value);
        setRowsPerPage(rowsPerPage);
        setPage(1)
        refetch_orders();
    }

    const onSearchChange = (value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }

    const onClear = () => {
        setFilterValue("");
        setPage(1);
    }

    const topContent =
        <div className="flex flex-col gap-4">
            <div className="flex justify-between gap-3 items-end">
                <Input
                    isClearable
                    className="w-full"
                    placeholder="Search by name..."
                    startContent={<SearchIcon />}
                    value={filterValue}
                    onClear={() => onClear()}
                    onValueChange={onSearchChange}
                />
                <div className="flex gap-3">
                    {/* <Dropdown>
                        <DropdownTrigger className="hidden sm:flex">
                            <Button
                                endContent={<ChevronDownIcon className="text-small" />}
                                variant="flat"
                            >
                                Payment Status
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Table Columns"
                            closeOnSelect={false}
                            selectedKeys={statusFilter}
                            selectionMode="multiple"
                            onSelectionChange={setStatusFilter}
                        >
                            {paymentStatusOptions.map((status) => (
                                <DropdownItem key={status.uid} className="capitalize">
                                    {capitalize(status.name)}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown> */}
                    {/* <Dropdown>
                        <DropdownTrigger className="hidden sm:flex">
                            <Button
                                endContent={<ChevronDownIcon className="text-small" />}
                                variant="flat"
                            >
                                Challan Status
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Table Columns"
                            closeOnSelect={false}
                            selectedKeys={visibleColumns}
                            selectionMode="multiple"
                            onSelectionChange={setVisibleColumns}
                         >
                            {echallanStatusOptions.map((status) => (
                                <DropdownItem key={status.uid} className="capitalize">
                                    {capitalize(status.name)}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown> */}
                    <Button color="primary" endContent={<PlusIcon />} onPress={handleAddNewPost}>
                        Add New
                    </Button>
                </div>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-default-400 text-small">
                    Total {orders_state?.pagination?.total} orders
                </span>
                <label className="flex items-center text-default-400 text-small">
                    Rows per page:
                    <select
                        className="bg-transparent outline-none text-default-400 text-small"
                        onChange={onRowsPerPageChange}
                    >
                        <option value="2" selected={orders_state?.pagination?.per_page == 2}>
                            2
                        </option>
                        <option value="5" selected={orders_state?.pagination?.per_page == 5}>
                            5
                        </option>
                        <option value="10" selected={orders_state?.pagination?.per_page == 10}>
                            10
                        </option>
                        <option value="15" selected={orders_state?.pagination?.per_page == 15}>
                            15
                        </option>
                    </select>
                </label>
            </div>
        </div>



    const bottomContent = <div className="py-2 px-2 flex justify-between items-center">
        <span className=""></span>
        <Pagination
            isCompact
            showControls
            showShadow
            color="primary"
            page={orders_state?.pagination?.current_page || 1}
            total={orders_state?.pagination?.total ? Math.ceil(orders_state?.pagination?.total / rowsPerPage) : 2}
            onChange={(page: number) => setCurrentPage(page)}
            className="overflow-x-visible"
        />
        <span className=""></span>
    </div>


    return (
        <Table
            aria-label="Order table with pagination"
            isHeaderSticky
            removeWrapper
            bottomContent={bottomContent}
            bottomContentPlacement="outside"
            selectionMode="single"
            sortDescriptor={sortDescriptor}
            topContent={topContent}
            topContentPlacement="outside"
            onSortChange={setSortDescriptor}
        >
            <TableHeader columns={headerColumns}>
                {(column) => (
                    <TableColumn
                        key={column.uid}
                        align={column.uid === "actions" ? "center" : "start"}
                        allowsSorting={column.sortable}
                    >
                        {column.name}
                    </TableColumn>
                )}
            </TableHeader>
            <TableBody
                isLoading={!orders_state_loading ? false : true} loadingContent={<Spinner />}
                items={
                    is_orders_fetched && orders_state && orders_state.data.length
                        ? orders_state.data
                        : []
                }
            // isLoading={orders_state_loading ? false : true}
            >
                {(item) => (
                    <TableRow key={item.order_item_id}>
                        {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}
