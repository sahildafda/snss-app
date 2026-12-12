import { Box, Button, Text, Badge, Flex, HStack } from "@chakra-ui/react";
import { Link } from "react-router-dom";

const OfferCard = ({ offerInfo }) => {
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
                    LIMITED INTRO OFFER
                </Badge>
                <Badge colorScheme="orange" px={3} py={1} rounded="full">
                    Only {remaining} of {limit} Free Slots Left!
                </Badge>
            </HStack>

            <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" color="gray.800" mb={1.5}>
                Get your first counselling session FREE!
            </Text>

            <Text color="gray.600" fontSize={{ base: "sm", md: "md" }} maxW="3xl">
                First-time clients receive a complimentary 1-on-1 session with our relationship
                counsellor. Book now before the free slots run out.
            </Text>

            <Flex mt={5}>
                <Button
                    as={Link}
                    to="/user/book-slot"
                    variant="primary"
                    rounded="full"
                    px={7}
                >
                    Claim Free Session
                </Button>
            </Flex>
        </Box>
    );
};

export default OfferCard;
