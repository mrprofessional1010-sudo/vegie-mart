import React, { useEffect, useRef } from 'react';

const GoogleSignInBtn = ({ onCredentialResponse }) => {
    const btnRef = useRef(null);

    useEffect(() => {
        // Define the callback function globally (or handle via window.google configuration)
        // Note: GIS requires a global callback or inline handling. 
        // The most robust React way with GIS 2.0 is using initialization.

        if (window.google) {
            window.google.accounts.id.initialize({
                client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || "708406310304-keaer54dmcjfq49onrs776e8v6iqhm5f.apps.googleusercontent.com",
                callback: onCredentialResponse
            });

            window.google.accounts.id.renderButton(
                btnRef.current,
                { theme: "outline", size: "large", width: "100%", text: "continue_with" }  // Customize attributes
            );
        }
    }, [onCredentialResponse]);

    return <div ref={btnRef} className="google-sign-in-btn"></div>;
};

export default GoogleSignInBtn;
