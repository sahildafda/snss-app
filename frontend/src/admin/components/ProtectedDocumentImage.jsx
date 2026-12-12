import { useEffect, useState } from "react";
import { Box, Center, Image, Spinner, Text } from "@chakra-ui/react";
import api from "../../services/api";

const ProtectedDocumentImage = ({ bookingId, type, alt }) => {
    const requestKey = bookingId && type ? `${bookingId}:${type}` : "";
    const [result, setResult] = useState({ key: "", src: "", error: false });

    useEffect(() => {
        if (!requestKey) return;

        let active = true;
        let objectUrl = "";

        const token = localStorage.getItem("token");
        api.get(`/bookings/${bookingId}/file/${type}`, {
            responseType: "blob",
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => {
                if (!active) return;
                objectUrl = URL.createObjectURL(res.data);
                setResult({ key: requestKey, src: objectUrl, error: false });
            })
            .catch(() => {
                if (active) {
                    setResult({ key: requestKey, src: "", error: true });
                }
            });

        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [bookingId, type, requestKey]);

    const loading = Boolean(requestKey) && result.key !== requestKey;

    if (loading) {
        return (
            <Center h="140px" bg="gray.50" rounded="lg" border="1px solid" borderColor="gray.200">
                <Spinner size="md" color="brand.500" />
            </Center>
        );
    }

    if (result.error || !result.src) {
        return (
            <Box p={4} bg="gray.50" rounded="lg" border="1px solid" borderColor="gray.200" textAlign="center">
                <Text fontSize="xs" color="gray.500">
                    Unable to load protected document preview.
                </Text>
            </Box>
        );
    }

    return (
        <Image
            src={result.src}
            alt={alt}
            maxH="260px"
            w="100%"
            objectFit="contain"
            rounded="lg"
            border="1px solid"
            borderColor="gray.200"
        />
    );
};

export default ProtectedDocumentImage;
