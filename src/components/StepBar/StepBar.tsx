"use client"

import { Locale } from "@/dictionaries/dictionaty";
import { useState } from "react";
import Stepper from "./Stepper";
import { Step } from "@/lib/store/step/types";
import HorizontalSteps from "./HorizontalSteps";


export default function StepBar({ steps, lang, currentStep }: { steps: Step[], lang: Locale, currentStep: number }) {
    // const [currentStep, setCurrentStep] = useState(0)
    const NUMBER_OF_STEPS = steps.length

    // const goToNextStep = () => setCurrentStep(prev => prev === NUMBER_OF_STEPS - 1 ? prev : prev + 1)
    // const goToPreviousStep = () => setCurrentStep(prev => prev <= 0 ? prev : prev - 1)

    return (

        <div className="ss:hidden xxs:hidden xs:hidden sm:hidden md:hidden lg:flex my-4 justify-center items-center w-full">
            <br />
            <Stepper steps={steps} currentStep={currentStep} numberOfSteps={NUMBER_OF_STEPS} lang={lang} />

            {/* <HorizontalSteps
                defaultStep={currentStep}
                // lang={lang}
                steps={[
                    {
                        title: "Create account",
                    },
                    {
                        title: "Company Information",
                    },
                    {
                        title: "Choose Address",
                    },
                    {
                        title: "Complete Payment",
                    },
                    {
                        title: "Preview and Confirm",
                    },
                ]}
            /> */}


            {/* <section className="mt-10 flex justify-center w-full gap-10">
              
                <button onClick={goToPreviousStep} className="bg-primary btn btn-sm text-white p-2 rounded-md">Previous step</button>
                <button onClick={goToNextStep} className="bg-primary btn btn-sm text-white p-2 rounded-md">Next step</button>
           
            </section> */}

        </div>
    )
}
