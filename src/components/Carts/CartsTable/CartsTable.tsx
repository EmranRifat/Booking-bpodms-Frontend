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
    Checkbox,
} from "@heroui/react";
import { SearchIcon } from "../../common/icons/SearchIcon";
import { ChevronDownIcon } from "../../common/icons/ChevronDownIcon";
import { PlusIcon } from "../../common/icons/PlusIcon";
import { CartTableData, PaginationData } from "@/lib/store/order/types";
import { Cart } from "@/lib/store/cart/types";
import { Locale } from "@/dictionaries/dictionaty";
import { e_to_b, printNumber } from "@/lib/utils/EnglishNumberToBengali";
import { WeightUnit, get_service_name } from "@/lib/store/service/types";
import { useRouter } from "next/navigation";
import { CommonLocale, ServiceLocale } from "@/dictionaries/types";
import Cookies from "js-cookie";
import { useCarts } from "@/lib/hooks/useFetchCarts";
import { EyeIcon } from "../../Admin/icons/table/eye-icon";
import { EditIcon } from "../../common/icons/EditIcon";
import { DeleteIcon } from "../../common/icons/DeleteIcon";


const columns = [
    { name: "ID", bn_name: "আইডি", uid: "cart_id", sortable: true },
    { name: "RECIPIENT", bn_name: "প্রাপক", uid: "recipient", sortable: false },
    { name: "WEIGHT", bn_name: "ওজন", uid: "weight", sortable: true },
    { name: "SERVICE", bn_name: "সেবা", uid: "service", sortable: true },
    { name: "COST", bn_name: "মাশুল", uid: "cost", sortable: true },
    { name: "ACTIONS", bn_name: "অ্যাকশন", uid: "actions" },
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
    "cart_id",
    "recipient",
    "weight",
    "service",
    "cost",
    "actions",
];


interface CartsTableProps {
    lang: Locale;
    serviceLocale: ServiceLocale;
    commonLocale: CommonLocale;
}

export default function CartsTable({
    lang,
    serviceLocale,
    commonLocale
}: CartsTableProps) {
    const [searchValue, setSearchValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS)
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const access = Cookies.get("access") || "";

    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "age",
        direction: "ascending",
    });



    const { isOpen, onOpen, onClose } = useDisclosure();

    const {
        isFetched: is_carts_fetched,
        data: carts_state,
        error: carts_state_error,
        isLoading: carts_state_loading,
        isFetching: carts_state_fetching,
        refetch: refetch_carts,
    } = useCarts(access, rowsPerPage, page, searchValue);
    const router = useRouter();


    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;

        return columns.filter((column) =>
            Array.from(visibleColumns).includes(column.uid)
        );
    }, [visibleColumns]);

    // const pages = Math.ceil(carts_state?.pagination?.total / rowsPerPage);

    const handleCartsTrack = (cart_id: number) => {
        if (!cart_id && cart_id <= 0) return;
        router.push(`/cart_tracking?cart=${cart_id}`);
    };

    const handleOpen = () => {
        onOpen();
    };

    const setCurrentPage = (page_number: number) => {
        setPage(page_number)
        refetch_carts();
    };
    const handleAddNewPost = () => {
        router.push("/service")
    };

    console.log("carts_state", carts_state)


    const handleToggleActivation = (isSelected: boolean) => {
        console.log("row action", isSelected)
    }
    const handleCartEdit = (post_id: number, recipient_id: number, sender_id: number, cart_id: number) => {
        console.log("row action")
        router.push(`/service?post=${post_id}&recipient=${recipient_id}&sender=${sender_id}&cart=${cart_id}`)
    }



    const renderCell = (cart: CartTableData, columnKey: React.Key) => {
        const cellValue = cart[columnKey as keyof CartTableData];
        switch (columnKey) {

            // case "active":
            //     return (
            //         <div>
            //             <Checkbox isSelected={cart.active ? true : false}
            //                 onValueChange={(isSelected: boolean) => handleToggleActivation(isSelected)}
            //             />
            //         </div>
            //     );

            case "cart_id":
                return (
                    <div>
                        <p>{cart.cart_id}</p>
                    </div>
                );
            case "recipient":
                return (
                    <div>
                        <p>{cart.recipient}</p>
                        <p className="font-sm text-default-400">
                            {cart.address.length >= 10
                                ? `${cart.address.slice(0, 14)}...`
                                : cart.address}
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
                            {get_service_name(cart.service_key, serviceLocale)}
                        </p>
                        <p className="text-bold text-tiny capitalize text-default-400">
                            ({lang == "bn" ? e_to_b(`${cart.weight_lower}`) : cart.weight_lower} -{" "}
                            {lang == "bn" ? e_to_b(`${cart.weight_upper}`) : cart.weight_upper}){" "}
                            {cart.weight_unit == WeightUnit["G"]
                                ? lang == "en"
                                    ? "gm"
                                    : "গ্রাম"
                                : lang == "bn"
                                    ? "কেজি"
                                    : "kg"}
                        </p>
                    </div>
                );

            case "actions":
                return (
                    <div className="relative flex items-center gap-2">

                        <Tooltip color="primary" content="Edit cart">
                            <span className="text-lg text-default-400 cursor-pointer active:opacity-50" onClick={() => handleCartEdit(cart.post_id, cart.recipient_id, cart.sender_id, cart.cart_id)}>
                                <EditIcon />
                            </span>
                        </Tooltip>
                        <Tooltip color="danger" content="Delete cart">
                            <span className="text-lg text-danger cursor-pointer active:opacity-50">
                                <DeleteIcon />
                            </span>
                        </Tooltip>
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
        refetch_carts();
    }

    const onSearchChange = (value?: string) => {
        if (value) {
            setSearchValue(value);
            setPage(1);
        } else {
            setSearchValue("");
        }
    }

    const onClear = () => {
        setSearchValue("");
        setPage(1);
    }

    const topContent =
        <div className="flex flex-col gap-4">
            <div className="flex justify-between gap-3 items-end">
                <Input
                    isClearable
                    className="w-full"
                    placeholder={`${commonLocale.search_by_name_or_phone}...`}
                    startContent={<SearchIcon />}
                    value={searchValue}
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
                        {commonLocale.add_new}
                    </Button>
                </div>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-default-400 text-small">
                    {serviceLocale.total} {printNumber(lang, carts_state?.pagination?.total ? carts_state?.pagination?.total : 0)} {commonLocale.carts}
                </span>
                <label className="flex items-center text-default-400 text-small">
                    {commonLocale.rows_per_page}:
                    <select
                        className="bg-transparent outline-none text-default-400 text-small"
                        onChange={onRowsPerPageChange}
                    >
                        <option value="2" selected={rowsPerPage == 2}>
                            {printNumber(lang, 2)}
                        </option>
                        <option value="5" selected={rowsPerPage == 5}>
                            {printNumber(lang, 5)}
                        </option>
                        <option value="10" selected={rowsPerPage == 10}>
                            {printNumber(lang, 10)}
                        </option>
                        <option value="15" selected={rowsPerPage == 15}>
                            {printNumber(lang, 15)}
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
            page={carts_state?.pagination?.current_page || 1}
            total={carts_state?.pagination?.total ? Math.ceil(carts_state?.pagination?.total / rowsPerPage) : 2}
            onChange={(page: number) => setCurrentPage(page)}
            className="overflow-x-visible"
        />
        <span className=""></span>
    </div>


    return (
        <Table
            aria-label="Carts table with pagination"
            isHeaderSticky
            removeWrapper
            bottomContent={bottomContent}
            bottomContentPlacement="outside"
            selectionMode="multiple"
            // allowDuplicateSelectionEvents={false}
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
                        className={lang == "bn" ? "text-md" : "text-sm"}
                    >
                        {lang == "en" ? column.name : column.bn_name}
                    </TableColumn>
                )}
            </TableHeader>
            <TableBody
                isLoading={!carts_state_loading ? false : true} loadingContent={<Spinner />}
                items={
                    is_carts_fetched && carts_state && carts_state.data.length
                        ? carts_state.data
                        : []
                }
            // isLoading={carts_state_loading ? false : true}
            >
                {(item) => (
                    <TableRow key={item.cart_item_id} className={`bg-${item.rowColorLight} dark:bg-${item.rowColorDark}`}>
                        {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
}
