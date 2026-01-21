"use client";
import { Locale } from '@/dictionaries/dictionaty';
import { Step } from '@/lib/store/step/types';
import { e_to_b } from '@/lib/utils/EnglishNumberToBengali';
import React from 'react';

export default function Stepper({ steps, currentStep, numberOfSteps, lang }: {
    steps: Step[], currentStep: number, numberOfSteps: number, lang: Locale
}) {
    // Function to return the background color of a step circle
    const activeCircleColor = (index: number) => currentStep >= index ? 'bg-postGreenLight' : 'bg-postLight';
    // Function to return the text color of a step
    const activeTextColor = (index: number) => currentStep >= index ? 'text-white' : 'text-black';
    // Function to return the color of the connector line between steps
    const activeLineColor = (index: number) => currentStep >= index ? 'bg-postGreenLight' : 'bg-postLight';
    const isFinalStep = (index: number) => index === numberOfSteps - 1;

    return (
        <div className="flex justify-center  ">
            {steps.map((step, index) => (
                <React.Fragment key={index}>
                    <div className='flex flex-col items-center gap-0 '>
                    
                        <div className={`rounded-full py-2 px-4 text-postDark ${activeCircleColor(index)} ${activeTextColor(index)}`}>
                            {lang === "bn" ? e_to_b(`${index + 1}`) : (index + 1)}
                        </div>
                        <p className='w-20 mt-2 text-center text-postDark dark:text-postLight'>{lang === "bn" ? step.bn_label : step.label}</p>
                    </div>
    
                    {isFinalStep(index) ? null : <div className={`mt-5 w-20 h-0.5 ${activeLineColor(index + 1)}`}></div>}
                    
                </React.Fragment>
            ))}
        </div>
    );
}
