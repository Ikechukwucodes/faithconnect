import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, CreditCard, Lock } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: () => void;
  therapistName?: string;
  amount?: string;
  sessionType?: string;
}

const paymentSchema = z.object({
  cardNumber: z.string().min(16, "Card number must be at least 16 digits").max(19, "Card number is too long"),
  expiryDate: z.string().regex(/^\d{2}\/\d{2}$/, "Expiry date must be in MM/YY format"),
  cvv: z.string().min(3, "CVV must be at least 3 digits").max(4, "CVV is too long"),
  cardholderName: z.string().min(2, "Cardholder name is required"),
  billingZip: z.string().min(5, "Billing ZIP code is required"),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export default function PaymentModal({ 
  isOpen, 
  onClose, 
  onPaymentComplete,
  therapistName = "Dr. Sarah Mitchell",
  amount = "120.00",
  sessionType = "Video Therapy Session"
}: PaymentModalProps) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      cardholderName: "",
      billingZip: "",
    },
  });

  const onSubmit = async (data: PaymentFormData) => {
    setIsProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Payment Successful",
        description: "Your session has been booked and confirmed.",
      });
      
      onPaymentComplete();
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "There was an error processing your payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCardNumber = (value: string) => {
    // Remove all non-digit characters
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    // Add spaces every 4 digits
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-full" data-testid="payment-modal">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-lg font-semibold text-accent flex items-center" data-testid="text-payment-title">
            <CreditCard className="mr-2" />
            Secure Payment
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Session Summary */}
          <div className="bg-gray-50 rounded-lg p-4" data-testid="payment-summary">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-session-type">{sessionType}</span>
                <span className="font-semibold text-accent" data-testid="text-session-amount">${amount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-therapist-name">with {therapistName}</span>
              </div>
              <div className="flex items-center justify-between border-t border-gray-200 pt-2 mt-2">
                <span className="font-medium text-accent">Total</span>
                <span className="font-semibold text-accent text-lg" data-testid="text-total-amount">${amount}</span>
              </div>
            </div>
          </div>
          
          {/* Payment Form */}
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="cardholderName" className="block text-sm font-medium text-gray-700 mb-1">
                Cardholder Name
              </Label>
              <Input
                {...form.register("cardholderName")}
                placeholder="John Doe"
                data-testid="input-cardholder-name"
              />
              {form.formState.errors.cardholderName && (
                <p className="text-sm text-red-600 mt-1" data-testid="error-cardholder-name">
                  {form.formState.errors.cardholderName.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </Label>
              <Input
                {...form.register("cardNumber")}
                placeholder="1234 5678 9012 3456"
                onChange={(e) => {
                  const formatted = formatCardNumber(e.target.value);
                  form.setValue("cardNumber", formatted);
                }}
                maxLength={19}
                data-testid="input-card-number"
              />
              {form.formState.errors.cardNumber && (
                <p className="text-sm text-red-600 mt-1" data-testid="error-card-number">
                  {form.formState.errors.cardNumber.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </Label>
                <Input
                  {...form.register("expiryDate")}
                  placeholder="MM/YY"
                  onChange={(e) => {
                    const formatted = formatExpiryDate(e.target.value);
                    form.setValue("expiryDate", formatted);
                  }}
                  maxLength={5}
                  data-testid="input-expiry-date"
                />
                {form.formState.errors.expiryDate && (
                  <p className="text-sm text-red-600 mt-1" data-testid="error-expiry-date">
                    {form.formState.errors.expiryDate.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </Label>
                <Input
                  {...form.register("cvv")}
                  placeholder="123"
                  maxLength={4}
                  type="password"
                  data-testid="input-cvv"
                />
                {form.formState.errors.cvv && (
                  <p className="text-sm text-red-600 mt-1" data-testid="error-cvv">
                    {form.formState.errors.cvv.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="billingZip" className="block text-sm font-medium text-gray-700 mb-1">
                Billing ZIP Code
              </Label>
              <Input
                {...form.register("billingZip")}
                placeholder="12345"
                data-testid="input-billing-zip"
              />
              {form.formState.errors.billingZip && (
                <p className="text-sm text-red-600 mt-1" data-testid="error-billing-zip">
                  {form.formState.errors.billingZip.message}
                </p>
              )}
            </div>
            
            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center">
                <Shield className="text-blue-600 mr-2" />
                <div>
                  <span className="text-sm text-blue-700 font-medium" data-testid="text-security-notice">
                    Secured by 256-bit SSL encryption
                  </span>
                  <p className="text-xs text-blue-600 mt-1" data-testid="text-security-details">
                    Your payment information is encrypted and secure. We never store your card details.
                  </p>
                </div>
              </div>
            </div>
            
            <Button 
              type="submit"
              disabled={isProcessing}
              className="w-full faith-button-primary py-3 rounded-lg font-medium"
              data-testid="button-complete-payment"
            >
              {isProcessing ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing Payment...
                </div>
              ) : (
                <div className="flex items-center">
                  <Lock className="mr-2 h-4 w-4" />
                  Complete Secure Payment
                </div>
              )}
            </Button>
          </form>

          {/* Additional Security Info */}
          <div className="text-center pt-2">
            <p className="text-xs text-gray-500" data-testid="text-refund-policy">
              Full refund available up to 24 hours before your session
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
