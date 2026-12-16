import { Box, Button, Text, Badge, Flex, HStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const OfferCard = ({ offerInfo }) => {
    const { t } = useLanguage();

    if (
        offerInfo &&
        (!offerInfo.freeOfferEnabled ||
            offerInfo.remainingFreeSlots <= 0 ||
            offerInfo.hasExistingBooking)
    ) {
        return null;
    }

    const remaining = offerInfo?.remainingFreeSlots ?? 10;
    const limit = offerInfo?.freeSlotsLimit ?? 10;

    return (
        <Box
            bgGradient="linear(to-r, teal.50, emerald.50, blue.50)"
            p={{ base: 5, md: 7 }}
            rounded="2xl"
            border="1px solid"
            borderColor="teal.200"
            shadow="sm"
        >
            <HStack justify="space-between" wrap="wrap" gap={2} mb={2}>
                <Badge colorScheme="teal" px={3} py={1} rounded="full">
                    {t("offerBadge")}
                </Badge>
                <Badge colorScheme="orange" px={3} py={1} rounded="full">
                    {remaining} / {limit} {t("freeSessionsBadgeSuffix")}
                </Badge>
            </HStack>

            <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" color="gray.800" mb={1.5}>
                {t("offerTitle")}
            </Text>

            <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} maxW="3xl">
                {t("offerDesc")}
            </Text>

            <Flex mt={5}>
                <Button
                    as={Link}
                    to="/user/book-slot"
                    variant="primary"
                    rounded="full"
                    px={7}
                >
                    {t("claimFreeSession")}
                </Button>
            </Flex>
        </Box>
    );
};

export default OfferCard;
