import { Button } from '@heroui/react';
import React from 'react';
import { PlusIcon } from '../common/icons/PlusIcon';

const AdminServiceComponent = () => {
    return (
        <div>
            <div className='flex justify-between py-4 px-4'>
                <p className='text-lg font-bold'>Admin Service</p>
                <div className='flex gap-3'>
                    <Button
                        color='success'
                        endContent={<PlusIcon size={20} height={20} width={20} />}
                    >
                        Add Service
                    </Button>
                    <Button
                        color='success'
                        className='text-md'
                    // isLoading={loading}
                    // onClick={handleSubmitServices}
                    >
                        <p>Save Service</p>
                        <span>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                            </svg>

                        </span>
                    </Button>

                </div>

            </div>

        </div>
    );
};

export default AdminServiceComponent;