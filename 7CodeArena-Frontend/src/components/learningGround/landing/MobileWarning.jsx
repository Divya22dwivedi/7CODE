import { useEffect, useState } from "react";

const MobileWarning = ({ isOpen, onClose }) => {

    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {

        const checkDevice = () => {

            const mobile =
                /Android|iPhone|iPad|iPod|Windows Phone/i.test(
                    navigator.userAgent
                );

            setIsMobile(mobile);
        };

        checkDevice();

    }, []);


    // Physical mobile/tablet nahi hai
    if (!isMobile) {
        return null;
    }

    // Parent ne close kiya
    if (!isOpen) {
        return null;
    }


    return (
        <div
            className="
                fixed
                inset-0
                z-[9999]
                flex
                items-center
                justify-center
                bg-black/50
                p-4
            "
        >

            <div
                className="
                    bg-white
                    p-8
                    rounded-lg
                    shadow-xl
                    text-center
                    w-full
                    max-w-sm
                    relative
                "
            >

                <button
                    onClick={onClose}
                    className="
                        absolute
                        top-2
                        right-4
                        text-red-500
                        hover:text-black
                        text-3xl
                        font-bold
                    "
                >
                    &times;
                </button>

                <h2 className="
                    text-xl
                    font-bold
                    mb-4
                ">
                    Desktop Recommended
                </h2>

                <p className="
                    text-gray-600
                    leading-relaxed
                ">
                    For the best experience, please use a
                    laptop or desktop. Our mobile version
                    is currently under development.
                </p>

            </div>

        </div>
    );
};

export default MobileWarning;