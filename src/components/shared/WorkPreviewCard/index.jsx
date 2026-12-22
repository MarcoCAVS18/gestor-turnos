// src/components/shared/WorkPreviewCard/index.jsx

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Briefcase, Truck, Bike, Car, User, Package } from 'lucide-react';
import { formatCurrencyExact } from '../../../utils/currency';
import Card from '../../ui/Card';
import Badge from '../../ui/Badge';
import Flex from '../../ui/Flex';

const WorkPreviewCard = ({ work }) => {
  const { t } = useTranslation();
  
  if (!work) return null;

  const isDelivery = work.type === 'delivery';

  // Get vehicle icon for delivery
  const getVehicleIcon = (vehicle) => {
    switch (vehicle) {
      case 'Bicycle': return <Bike size={16} className="text-green-600 dark:text-green-400" />;
      case 'Motorcycle': return <Truck size={16} className="text-orange-600 dark:text-orange-400" />;
      case 'Car': return <Car size={16} className="text-blue-500" />;
      case 'On foot': return <User size={16} className="text-gray-500" />;
      default: return <Package size={16} className="text-gray-400" />;
    }
  };

  return (
    <Card>
      <Flex variant="start-between" className="mb-4">
        <div className="flex items-center">
          <Flex variant="center"
            className="w-12 h-12 rounded-lg mr-4"
            style={{ backgroundColor: work.color }}
          >
            {isDelivery ? (
              <Truck className="h-6 w-6 text-white" />
            ) : (
              <Briefcase className="h-6 w-6 text-white" />
            )}
          </Flex>
          <div>
            <Flex className="gap-2 mb-1">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{work.name}</h2>
              {isDelivery && (
                <Badge variant="success" size="xs" rounded>
                  {t('nav.delivery')}
                </Badge>
              )}
            </Flex>
            {work.description && (
              <p className="text-gray-600 dark:text-gray-400 text-sm">{work.description}</p>
            )}
          </div>
        </div>
      </Flex>
      
      {isDelivery ? (
        // Specific information for delivery works
        <div className="space-y-3">
          {work.platform && (
            <Flex>
              <Package className="h-5 w-5 text-blue-500 mr-2" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{t('shared.workPreview.platform')}</p>
                <p className="font-semibold dark:text-gray-200">{work.platform}</p>
              </div>
            </Flex>
          )}          
          {work.vehicle && (
            <Flex>
              {getVehicleIcon(work.vehicle)}
              <div className="ml-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">{t('shared.workPreview.vehicle')}</p>
                <p className="font-semibold dark:text-gray-200">{work.vehicle}</p>
              </div>
            </Flex>
          )}          
          <Flex>
            <Package className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('shared.workPreview.jobType')}</p>
              <p className="font-semibold dark:text-gray-200">{t('shared.workPreview.variableEarnings')}</p>
            </div>
          </Flex>
        </div>
      ) : (
        // Information for traditional works
        <div className="space-y-3">
          {work.baseRate && (
            <Flex>
              <Briefcase className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{t('shared.workPreview.baseRate')}</p>
                <p className="font-semibold dark:text-gray-200">{formatCurrencyExact(work.baseRate)}/hour</p>
              </div>
            </Flex>
          )}          
          {work.rates && (
            <div className="space-y-3 mt-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('shared.workPreview.specialRates')}</p>
              <div className="grid grid-cols-2 gap-2">
                {work.rates.day && (
                  <div className="text-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border dark:border-yellow-900/30">
                    <p className="text-xs text-gray-600 dark:text-gray-400">{t('common.day')}</p>
                    <p className="font-semibold text-sm dark:text-gray-200">{formatCurrencyExact(work.rates.day)}/h</p>
                  </div>
                )}
                
                {work.rates.afternoon && (
                  <div className="text-center p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg border dark:border-orange-900/30">
                    <p className="text-xs text-gray-600 dark:text-gray-400">{t('common.afternoon')}</p>
                    <p className="font-semibold text-sm dark:text-gray-200">{formatCurrencyExact(work.rates.afternoon)}/h</p>
                  </div>
                )}
                
                {work.rates.night && (
                  <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border dark:border-blue-900/30">
                    <p className="text-xs text-gray-600 dark:text-gray-400">{t('common.night')}</p>
                    <p className="font-semibold text-sm dark:text-gray-200">{formatCurrencyExact(work.rates.night)}/h</p>
                  </div>
                )}
                
                {work.rates.saturday && (
                  <div className="text-center p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg border dark:border-purple-900/30">
                    <p className="text-xs text-gray-600 dark:text-gray-400">{t('common.saturday')}</p>
                    <p className="font-semibold text-sm dark:text-gray-200">{formatCurrencyExact(work.rates.saturday)}/h</p>
                  </div>
                )}
                
                {work.rates.sunday && (
                  <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded-lg border dark:border-red-900/30">
                    <p className="text-xs text-gray-600 dark:text-gray-400">{t('common.sunday')}</p>
                    <p className="font-semibold text-sm dark:text-gray-200">{formatCurrencyExact(work.rates.sunday)}/h</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default WorkPreviewCard;
