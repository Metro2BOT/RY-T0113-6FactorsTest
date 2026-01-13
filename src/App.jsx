import React, { useState, useMemo } from 'react';

// ═══════════════════════════════════════════════════════════════════════════════
// RY T0113@0046CST PITptcATCsccatSCCasc 6 Factors Test
// FULL BI-DIRECTIONAL CONSTRAINT CASCADE ENGINE
// ANY FIELD SELECTION PROPERLY FILTERS ALL OTHER FIELDS
// SCC→SCCAT HARD MAPPING | ASC→PATHWAY FILTERING | XPIT/OPIT = INCOMPLETE
// ═══════════════════════════════════════════════════════════════════════════════

const STATUS = {
  VIABLE: 'VIABLE',
  NON_VIABLE: 'NON_VIABLE',
  INCOMPLETE: 'INCOMPLETE',
  NULL: 'NULL'
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCC → SCCAT HARD MAPPING (SCC belongs to EXACTLY ONE SCCAT)
// ═══════════════════════════════════════════════════════════════════════════════
const SCC_TO_SCCAT = {
  // CPOT (Closed Permanently or Temporarily)
  'I': 'CPOT', 'M': 'CPOT', 'AP': 'CPOT', 'BL': 'CPOT', 'CI': 'CPOT', 'CJ': 'CPOT', 'CL': 'CPOT',
  // LSNG (Leasing) - Requires ATC=13 or 3A
  'BB': 'LSNG', 'BC': 'LSNG', 'BD': 'LSNG', 'BE': 'LSNG', 'BF': 'LSNG', 'BG': 'LSNG', 
  'BH': 'LSNG', 'BI': 'LSNG', 'BJ': 'LSNG', 'BK': 'LSNG', 'BS': 'LSNG',
  // LACT (Legal Action)
  'AM': 'LACT',
  // SPA (Special Payment Arrangements)
  'B': 'SPA', 'C': 'SPA', 'AB': 'SPA', 'AC': 'SPA', 'AI': 'SPA', 'AO': 'SPA', 
  'AU': 'SPA', 'AX': 'SPA', 'BN': 'SPA', 'BP': 'SPA', 'BT': 'SPA', 'CP': 'SPA',
  // TRNF (Transferred)
  'H': 'TRNF', 'O': 'TRNF', 'AN': 'TRNF', 'AT': 'TRNF', 'BA': 'TRNF',
  // RFNC (Refinanced)
  'AS': 'RFNC',
  // SLD (Sold)
  'AH': 'SLD',
  // OTHR (Other)
  'S': 'OTHR', 'V': 'OTHR', 'AV': 'OTHR', 'AW': 'OTHR', 'AZ': 'OTHR', 
  'BO': 'OTHR', 'CH': 'OTHR', 'CK': 'OTHR', 'CM': 'OTHR', 'CN': 'OTHR', 'CO': 'OTHR',
  // ROC (Removal of Comment)
  'Blank': 'ROC'
};

// SCCAT → SCC mapping (derived from above)
const SCCAT_TO_SCC = {
  'CPOT': ['I', 'M', 'AP', 'BL', 'CI', 'CJ', 'CL'],
  'LSNG': ['BB', 'BC', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BK', 'BS'],
  'LACT': ['AM'],
  'SPA': ['B', 'C', 'AB', 'AC', 'AI', 'AO', 'AU', 'AX', 'BN', 'BP', 'BT', 'CP'],
  'TRNF': ['H', 'O', 'AN', 'AT', 'BA'],
  'RFNC': ['AS'],
  'SLD': ['AH'],
  'OTHR': ['S', 'V', 'AV', 'AW', 'AZ', 'BO', 'CH', 'CK', 'CM', 'CN', 'CO'],
  'ROC': ['Blank']
};

// ═══════════════════════════════════════════════════════════════════════════════
// COMPLETE QPIT PATHWAY DATABASE
// ═══════════════════════════════════════════════════════════════════════════════
const PATHWAYS = {
  'QBSLCU-C': {
    pit: 'A', ptc: 'C', acronym: 'QBSLCU', type: 'QPIT',
    viableATCs: ['15', '43', '47', '7A', '9B'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QBSLCU-I': {
    pit: 'A', ptc: 'I', acronym: 'QBSLCU', type: 'QPIT',
    viableATCs: ['00', '01', '02', '03', '04', '05', '06', '10', '11', '13', '17', '20', '90', '91', '95', '0A', '3A', '6A', '9A', '7B', '0F'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LSNG', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
    lsngRequiresATC: ['13', '3A']
  },
  'QCSA-O': {
    pit: 'B', ptc: 'O', acronym: 'QCSA', type: 'QPIT',
    viableATCs: ['50', '93'],
    viableASCs: ['11', '13', '62', '63', '71', '78', '80', '82', '83', '84', '93', 'DA'],
    viableSCCATs: ['LACT', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QCCnRC-O': {
    pit: 'C', ptc: 'O', acronym: 'QCCnRC', type: 'QPIT',
    viableATCs: ['18', '37', '2A', '8A'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QCCnRC-R': {
    pit: 'C', ptc: 'R', acronym: 'QCCnRC', type: 'QPIT',
    viableATCs: ['18', '37', '2A', '8A', '0G'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QDBCA-O': {
    pit: 'D', ptc: 'O', acronym: 'QDBCA', type: 'QPIT',
    viableATCs: ['48', '0C', '77'],
    viableASCs: ['62', '93', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'SPA', 'OTHR', 'ROC'],
  },
  'QLFC-C': {
    pit: 'E', ptc: 'C', acronym: 'QLFC', type: 'QPIT',
    viableATCs: ['15', '43', '47', '7A', '9B'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QLFC-I': {
    pit: 'E', ptc: 'I', acronym: 'QLFC', type: 'QPIT',
    viableATCs: ['00', '01', '02', '03', '04', '05', '06', '10', '11', '13', '17', '20', '90', '91', '95', '0A', '3A', '6A', '9A', '7B', '0F'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LSNG', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
    lsngRequiresATC: ['13', '3A']
  },
  'QML-C': {
    pit: 'F', ptc: 'C', acronym: 'QML', type: 'QPIT',
    viableATCs: ['89'],
    viableASCs: ['11', '13', '62', '64', '65', '71', '78', '80', '82', '83', '84', '89', '93', '94', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QML-I': {
    pit: 'F', ptc: 'I', acronym: 'QML', type: 'QPIT',
    viableATCs: ['04', '05', '17', '0A', '9A', '6D', '0F'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '89', '93', '94', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QML-M': {
    pit: 'F', ptc: 'M', acronym: 'QML', type: 'QPIT',
    viableATCs: ['08', '19', '25', '26', '5A', '5B', '6B', '2C'],
    viableASCs: ['11', '13', '64', '65', '71', '78', '80', '82', '83', '84', '88', '89', '94', '97', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
    uniqueASC: { '88': 'HUD FHA Title 1 only' }
  },
  'QPOSA-C': {
    pit: 'G', ptc: 'C', acronym: 'QPOSA', type: 'QPIT',
    viableATCs: ['15'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QPOSA-I': {
    pit: 'G', ptc: 'I', acronym: 'QPOSA', type: 'QPIT',
    viableATCs: ['06'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QRRR-O': {
    pit: 'H', ptc: 'O', acronym: 'QRRR', type: 'QPIT',
    viableATCs: ['29'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QRAse-I': {
    pit: 'I', ptc: 'I', acronym: 'QRAse', type: 'QPIT',
    viableATCs: ['00', '01', '02', '03', '06', '11', '20', '90', '91'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QRAse-R': {
    pit: 'I', ptc: 'R', acronym: 'QRAse', type: 'QPIT',
    viableATCs: ['07', '18'],
    viableASCs: ['11', '13', '62', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QSFC-I': {
    pit: 'J', ptc: 'I', acronym: 'QSFC', type: 'QPIT',
    viableATCs: ['00', '01', '02', '03', '06', '11', '13', '3A'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '95', '96', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LSNG', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
    lsngRequiresATC: ['13', '3A']
  },
  'QSFC-R': {
    pit: 'J', ptc: 'R', acronym: 'QSFC', type: 'QPIT',
    viableATCs: ['07', '18'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QSLRFL-I': {
    pit: 'K', ptc: 'I', acronym: 'QSLRFL', type: 'QPIT',
    viableATCs: ['12', '65', '66', '67', '68'],
    viableASCs: ['11', '13', '61', '62', '71', '78', '80', '82', '83', '84', '93', '95', '97', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QSLRFL-O': {
    pit: 'K', ptc: 'O', acronym: 'QSLRFL', type: 'QPIT',
    viableATCs: ['69', '70', '71', '72', '73', '74', '75'],
    viableASCs: ['11', '13', '62', '71', '78', '80', '82', '83', '84', '93', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QSLRPL-C': {
    pit: 'L', ptc: 'C', acronym: 'QSLRPL', type: 'QPIT',
    viableATCs: ['15'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QSLRPL-I': {
    pit: 'L', ptc: 'I', acronym: 'QSLRPL', type: 'QPIT',
    viableATCs: ['12'],
    viableASCs: ['11', '13', '61', '62', '64', '71', '78', '80', '82', '83', '84', '93', '95', '97', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'RFNC', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QUC-I': {
    pit: 'M', ptc: 'I', acronym: 'QUC', type: 'QPIT',
    viableATCs: ['4D', '92'],
    viableASCs: ['11', '13', '61', '62', '63', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['LACT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  'QUC-O': {
    pit: 'M', ptc: 'O', acronym: 'QUC', type: 'QPIT',
    viableATCs: ['4D', '92'],
    viableASCs: ['11', '13', '62', '64', '71', '78', '80', '82', '83', '84', '93', '97', 'DA', 'DF'],
    viableSCCATs: ['CPOT', 'LACT', 'SLD', 'SPA', 'TRNF', 'OTHR', 'ROC'],
  },
  // XPIT and OPIT placeholders - marked as INCOMPLETE (no ASC data yet)
  'XBSL': { pit: 'N', ptc: null, acronym: 'XBSL', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XCSA': { pit: 'O', ptc: null, acronym: 'XCSA', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XCCI': { pit: 'P', ptc: null, acronym: 'XCCI', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XCU': { pit: 'Q', ptc: null, acronym: 'XCU', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XDBCA': { pit: 'R', ptc: null, acronym: 'XDBCA', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XGOVA': { pit: 'S', ptc: null, acronym: 'XGOVA', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XLF': { pit: 'T', ptc: null, acronym: 'XLF', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XML': { pit: 'V', ptc: null, acronym: 'XML', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XRC': { pit: 'W', ptc: null, acronym: 'XRC', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XRS': { pit: 'X', ptc: null, acronym: 'XRS', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XSF': { pit: 'Y', ptc: null, acronym: 'XSF', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XSLL': { pit: 'Z', ptc: null, acronym: 'XSLL', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'XUTL': { pit: '1', ptc: null, acronym: 'XUTL', type: 'XPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'OAFC': { pit: '2', ptc: null, acronym: 'OAFC', type: 'OPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'OINS': { pit: '3', ptc: null, acronym: 'OINS', type: 'OPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'OMHC': { pit: '4', ptc: null, acronym: 'OMHC', type: 'OPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'OSMA': { pit: '5', ptc: null, acronym: 'OSMA', type: 'OPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'OOTH': { pit: '6', ptc: null, acronym: 'OOTH', type: 'OPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
  'OIDTF': { pit: '7', ptc: null, acronym: 'OIDTF', type: 'OPIT', viableATCs: [], viableASCs: [], viableSCCATs: [] },
};

// Build indexes for reverse lookup
const buildIndexes = () => {
  const ascToPathways = {};
  const sccatToPathways = {};
  const atcToPathways = {};
  const ptcToPathways = {};
  
  Object.entries(PATHWAYS).forEach(([key, data]) => {
    if (data.type !== 'QPIT') return; // Only index QPITs
    
    data.viableASCs?.forEach(asc => {
      if (!ascToPathways[asc]) ascToPathways[asc] = [];
      ascToPathways[asc].push(key);
    });
    
    data.viableSCCATs?.forEach(sccat => {
      if (!sccatToPathways[sccat]) sccatToPathways[sccat] = [];
      sccatToPathways[sccat].push(key);
    });
    
    data.viableATCs?.forEach(atc => {
      if (!atcToPathways[atc]) atcToPathways[atc] = [];
      atcToPathways[atc].push(key);
    });
    
    if (data.ptc) {
      if (!ptcToPathways[data.ptc]) ptcToPathways[data.ptc] = [];
      ptcToPathways[data.ptc].push(key);
    }
  });
  
  return { ascToPathways, sccatToPathways, atcToPathways, ptcToPathways };
};

const INDEXES = buildIndexes();

// ═══════════════════════════════════════════════════════════════════════════════
// DROPDOWN OPTIONS
// ═══════════════════════════════════════════════════════════════════════════════
const PATHWAY_OPTIONS = Object.keys(PATHWAYS).filter(k => PATHWAYS[k].type === 'QPIT').map(k => ({ code: k, shortLabel: k }));

const PTC_OPTIONS = [
  { code: 'C', shortLabel: 'C (Line of Credit)' },
  { code: 'I', shortLabel: 'I (Installment)' },
  { code: 'M', shortLabel: 'M (Mortgage)' },
  { code: 'O', shortLabel: 'O (Open)' },
  { code: 'R', shortLabel: 'R (Revolving)' },
];

const ATC_OPTIONS = [
  { code: '00', shortLabel: '00 (Auto)' },
  { code: '01', shortLabel: '01 (Unsecured)' },
  { code: '02', shortLabel: '02 (Secured)' },
  { code: '03', shortLabel: '03 (Partial Sec)' },
  { code: '04', shortLabel: '04 (Home Imp)' },
  { code: '05', shortLabel: '05 (FHA Home)' },
  { code: '06', shortLabel: '06 (Install Sales)' },
  { code: '07', shortLabel: '07 (Charge Acct)' },
  { code: '08', shortLabel: '08 (RE Unknown)' },
  { code: '10', shortLabel: '10 (Business)' },
  { code: '11', shortLabel: '11 (Recreational)' },
  { code: '12', shortLabel: '12 (Education)' },
  { code: '13', shortLabel: '13 (Lease Non-Auto)' },
  { code: '15', shortLabel: '15 (Personal LOC)' },
  { code: '17', shortLabel: '17 (Manuf Housing)' },
  { code: '18', shortLabel: '18 (Credit Card)' },
  { code: '19', shortLabel: '19 (FHA Mortgage)' },
  { code: '20', shortLabel: '20 (Note Loan)' },
  { code: '25', shortLabel: '25 (VA Mortgage)' },
  { code: '26', shortLabel: '26 (Conv Mortgage)' },
  { code: '29', shortLabel: '29 (Rental)' },
  { code: '37', shortLabel: '37 (Combined)' },
  { code: '43', shortLabel: '43 (Debit OD/LOC)' },
  { code: '47', shortLabel: '47 (CL Secured)' },
  { code: '48', shortLabel: '48 (Collection)' },
  { code: '50', shortLabel: '50 (Family Supp)' },
  { code: '65', shortLabel: '65 (Gov Uns Guar)' },
  { code: '66', shortLabel: '66 (Gov Sec Guar)' },
  { code: '67', shortLabel: '67 (Gov Uns Dir)' },
  { code: '68', shortLabel: '68 (Gov Sec Dir)' },
  { code: '69', shortLabel: '69 (Gov Grant)' },
  { code: '70', shortLabel: '70 (Gov Overpay)' },
  { code: '71', shortLabel: '71 (Gov Fine)' },
  { code: '72', shortLabel: '72 (Gov Fee)' },
  { code: '73', shortLabel: '73 (Gov Emp Adv)' },
  { code: '74', shortLabel: '74 (Gov Misc)' },
  { code: '75', shortLabel: '75 (Gov Benefit)' },
  { code: '77', shortLabel: '77 (Returned Chk)' },
  { code: '89', shortLabel: '89 (HELOC)' },
  { code: '90', shortLabel: '90 (Medical)' },
  { code: '91', shortLabel: '91 (Consolidation)' },
  { code: '92', shortLabel: '92 (Utility)' },
  { code: '93', shortLabel: '93 (Child Support)' },
  { code: '95', shortLabel: '95 (Attorney Fees)' },
  { code: '0A', shortLabel: '0A (Timeshare)' },
  { code: '2A', shortLabel: '2A (Secured CC)' },
  { code: '3A', shortLabel: '3A (Auto Lease)' },
  { code: '4D', shortLabel: '4D (Telecom)' },
  { code: '5A', shortLabel: '5A (RE Jr Unk)' },
  { code: '5B', shortLabel: '5B (2nd Mortgage)' },
  { code: '6A', shortLabel: '6A (Comm Install)' },
  { code: '6B', shortLabel: '6B (Comm Mortgage)' },
  { code: '6D', shortLabel: '6D (Home Eq Inst)' },
  { code: '7A', shortLabel: '7A (Comm LOC)' },
  { code: '7B', shortLabel: '7B (Agricultural)' },
  { code: '8A', shortLabel: '8A (Business CC)' },
  { code: '9A', shortLabel: '9A (Sec Home Imp)' },
  { code: '9B', shortLabel: '9B (Bus Line PG)' },
  { code: '0C', shortLabel: '0C (Debt Buyer)' },
  { code: '2C', shortLabel: '2C (USDA Mortgage)' },
  { code: '0F', shortLabel: '0F (Construction)' },
  { code: '0G', shortLabel: '0G (Flex CC)' },
];

const SCCAT_OPTIONS = [
  { code: 'CPOT', shortLabel: 'CPOT (Closed)' },
  { code: 'LSNG', shortLabel: 'LSNG (Leasing)' },
  { code: 'LACT', shortLabel: 'LACT (Legal Action)' },
  { code: 'SPA', shortLabel: 'SPA (Special Pay)' },
  { code: 'TRNF', shortLabel: 'TRNF (Transferred)' },
  { code: 'RFNC', shortLabel: 'RFNC (Refinanced)' },
  { code: 'SLD', shortLabel: 'SLD (Sold)' },
  { code: 'OTHR', shortLabel: 'OTHR (Other)' },
  { code: 'ROC', shortLabel: 'ROC (Remove)' },
];

const SCC_OPTIONS = [
  { code: 'Blank', shortLabel: 'Blank (Remove)', sccat: 'ROC' },
  { code: 'B', shortLabel: 'B (Fin Counsel)', sccat: 'SPA' },
  { code: 'C', shortLabel: 'C (Co-maker)', sccat: 'SPA' },
  { code: 'H', shortLabel: 'H (Assumed)', sccat: 'TRNF' },
  { code: 'I', shortLabel: 'I (Remedy)', sccat: 'CPOT' },
  { code: 'M', shortLabel: 'M (Grantor Close)', sccat: 'CPOT' },
  { code: 'O', shortLabel: 'O (Transferred)', sccat: 'TRNF' },
  { code: 'S', shortLabel: 'S (Special)', sccat: 'OTHR' },
  { code: 'V', shortLabel: 'V (Adj Pending)', sccat: 'OTHR' },
  { code: 'AB', shortLabel: 'AB (Partial Pay)', sccat: 'SPA' },
  { code: 'AC', shortLabel: 'AC (Settled Less)', sccat: 'SPA' },
  { code: 'AH', shortLabel: 'AH (Sold)', sccat: 'SLD' },
  { code: 'AI', shortLabel: 'AI (Deferred)', sccat: 'SPA' },
  { code: 'AM', shortLabel: 'AM (Legal Action)', sccat: 'LACT' },
  { code: 'AN', shortLabel: 'AN (Recovery)', sccat: 'TRNF' },
  { code: 'AO', shortLabel: 'AO (Mod Pay Plan)', sccat: 'SPA' },
  { code: 'AP', shortLabel: 'AP (Line Susp)', sccat: 'CPOT' },
  { code: 'AS', shortLabel: 'AS (Refinanced)', sccat: 'RFNC' },
  { code: 'AT', shortLabel: 'AT (Transfer Close)', sccat: 'TRNF' },
  { code: 'AU', shortLabel: 'AU (Insurance)', sccat: 'SPA' },
  { code: 'AV', shortLabel: 'AV (Dispute Res)', sccat: 'OTHR' },
  { code: 'AW', shortLabel: 'AW (Dispute Prog)', sccat: 'OTHR' },
  { code: 'AX', shortLabel: 'AX (Disaster Def)', sccat: 'SPA' },
  { code: 'AZ', shortLabel: 'AZ (Lease Ext)', sccat: 'OTHR' },
  { code: 'BA', shortLabel: 'BA (New Servicer)', sccat: 'TRNF' },
  { code: 'BB', shortLabel: 'BB (Full Term Pend)', sccat: 'LSNG' },
  { code: 'BC', shortLabel: 'BC (Full Term Sat)', sccat: 'LSNG' },
  { code: 'BD', shortLabel: 'BD (Full Term Bal)', sccat: 'LSNG' },
  { code: 'BE', shortLabel: 'BE (Early Term Pend)', sccat: 'LSNG' },
  { code: 'BF', shortLabel: 'BF (Early Term Sat)', sccat: 'LSNG' },
  { code: 'BG', shortLabel: 'BG (Early Term Bal)', sccat: 'LSNG' },
  { code: 'BH', shortLabel: 'BH (Early Term Ins)', sccat: 'LSNG' },
  { code: 'BI', shortLabel: 'BI (Invol Repo)', sccat: 'LSNG' },
  { code: 'BJ', shortLabel: 'BJ (Invol Repo Sat)', sccat: 'LSNG' },
  { code: 'BK', shortLabel: 'BK (Invol Repo Bal)', sccat: 'LSNG' },
  { code: 'BL', shortLabel: 'BL (Lost/Stolen)', sccat: 'CPOT' },
  { code: 'BN', shortLabel: 'BN (Partial Workout)', sccat: 'SPA' },
  { code: 'BO', shortLabel: 'BO (Deed in Lieu)', sccat: 'OTHR' },
  { code: 'BP', shortLabel: 'BP (Forbearance)', sccat: 'SPA' },
  { code: 'BS', shortLabel: 'BS (Prepaid Lease)', sccat: 'LSNG' },
  { code: 'BT', shortLabel: 'BT (Int Only)', sccat: 'SPA' },
  { code: 'CH', shortLabel: 'CH (Guaranteed)', sccat: 'OTHR' },
  { code: 'CI', shortLabel: 'CI (Inactivity)', sccat: 'CPOT' },
  { code: 'CJ', shortLabel: 'CJ (Repay Phase)', sccat: 'CPOT' },
  { code: 'CK', shortLabel: 'CK (Line Reduced)', sccat: 'OTHR' },
  { code: 'CL', shortLabel: 'CL (Line Susp Coll)', sccat: 'CPOT' },
  { code: 'CM', shortLabel: 'CM (Coll Released)', sccat: 'OTHR' },
  { code: 'CN', shortLabel: 'CN (Fed Modified)', sccat: 'OTHR' },
  { code: 'CO', shortLabel: 'CO (Non-Fed Mod)', sccat: 'OTHR' },
  { code: 'CP', shortLabel: 'CP (Forbearance)', sccat: 'SPA' },
];

const ASC_OPTIONS = [
  { code: '11', shortLabel: '11 (Current 0-29 DPD)' },
  { code: '13', shortLabel: '13 (Paid/Closed Zero Bal)' },
  { code: '61', shortLabel: '61 (Paid-Vol Surrender)' },
  { code: '62', shortLabel: '62 (Paid-Was Collection)' },
  { code: '63', shortLabel: '63 (Paid-Was Repo)' },
  { code: '64', shortLabel: '64 (Paid-Was Charge-off)' },
  { code: '65', shortLabel: '65 (Paid-Forecl Started)' },
  { code: '71', shortLabel: '71 (30-59 DPD)' },
  { code: '78', shortLabel: '78 (60-89 DPD)' },
  { code: '80', shortLabel: '80 (90-119 DPD)' },
  { code: '82', shortLabel: '82 (120-149 DPD)' },
  { code: '83', shortLabel: '83 (150-179 DPD)' },
  { code: '84', shortLabel: '84 (180+ DPD)' },
  { code: '88', shortLabel: '88 (Gov Claim Filed)' },
  { code: '89', shortLabel: '89 (Deed in Lieu)' },
  { code: '93', shortLabel: '93 (Assigned Collections)' },
  { code: '94', shortLabel: '94 (Foreclosure Complete)' },
  { code: '95', shortLabel: '95 (Vol Surrender-Bal Due)' },
  { code: '96', shortLabel: '96 (Repossessed-Bal Due)' },
  { code: '97', shortLabel: '97 (Charge-off/Loss)' },
  { code: 'DA', shortLabel: 'DA (Delete-Not Fraud)' },
  { code: 'DF', shortLabel: 'DF (Delete-Fraud)' },
  { code: '05', shortLabel: '05 ⛔OBSOLETE' },
  { code: 'UU', shortLabel: 'UU (Unknown)' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APPLICATION
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [pathway, setPathway] = useState('');
  const [ptc, setPtc] = useState('');
  const [atc, setAtc] = useState('');
  const [sccat, setSccat] = useState('');
  const [scc, setScc] = useState('');
  const [asc, setAsc] = useState('');
  const [result, setResult] = useState(null);

  // Compute viable QPIT pathways based on ALL selections
  const viablePathways = useMemo(() => {
    let viable = new Set(Object.keys(PATHWAYS).filter(k => PATHWAYS[k].type === 'QPIT'));
    
    // Filter by specific pathway selection FIRST
    if (pathway) {
      viable = viable.has(pathway) ? new Set([pathway]) : new Set();
      return viable; // Short circuit - only this pathway
    }
    
    // Filter by ASC
    if (asc && asc !== '05' && asc !== 'UU') {
      const ascPathways = new Set(INDEXES.ascToPathways[asc] || []);
      viable = new Set([...viable].filter(p => ascPathways.has(p)));
    }
    
    // Filter by SCCAT
    if (sccat) {
      const sccatPathways = new Set(INDEXES.sccatToPathways[sccat] || []);
      viable = new Set([...viable].filter(p => sccatPathways.has(p)));
    }
    
    // Filter by SCC (SCC determines SCCAT)
    if (scc) {
      const sccSccat = SCC_TO_SCCAT[scc];
      if (sccSccat) {
        const sccatPathways = new Set(INDEXES.sccatToPathways[sccSccat] || []);
        viable = new Set([...viable].filter(p => sccatPathways.has(p)));
      }
    }
    
    // Filter by ATC
    if (atc) {
      const atcPathways = new Set(INDEXES.atcToPathways[atc] || []);
      viable = new Set([...viable].filter(p => atcPathways.has(p)));
    }
    
    // Filter by PTC
    if (ptc) {
      const ptcPathways = new Set(INDEXES.ptcToPathways[ptc] || []);
      viable = new Set([...viable].filter(p => ptcPathways.has(p)));
    }
    
    return viable;
  }, [asc, sccat, scc, atc, ptc, pathway]);

  // Get status for any field
  const getPathwayStatus = (code) => {
    const data = PATHWAYS[code];
    if (!data) return STATUS.NULL;
    if (data.type !== 'QPIT') return STATUS.INCOMPLETE;
    if (!asc && !sccat && !scc && !atc && !ptc && !pathway) return STATUS.NULL;
    return viablePathways.has(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
  };

  const getPtcStatus = (code) => {
    // If specific pathway selected, only its PTC is viable
    if (pathway) {
      const data = PATHWAYS[pathway];
      return data?.ptc === code ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    // Check what pathways are currently viable
    if (viablePathways.size > 0) {
      // Get all PTCs from viable pathways
      const viablePTCs = new Set([...viablePathways].map(p => PATHWAYS[p]?.ptc).filter(Boolean));
      return viablePTCs.has(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    if (!asc && !sccat && !scc && !atc) return STATUS.NULL;
    const ptcPathways = INDEXES.ptcToPathways[code] || [];
    return ptcPathways.some(p => viablePathways.has(p)) ? STATUS.VIABLE : STATUS.NON_VIABLE;
  };

  const getAtcStatus = (code) => {
    // If specific pathway selected, only its ATCs are viable
    if (pathway) {
      const data = PATHWAYS[pathway];
      return data?.viableATCs?.includes(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    // Check what ATCs exist across all viable pathways
    if (viablePathways.size > 0) {
      const viableATCs = new Set();
      [...viablePathways].forEach(p => {
        PATHWAYS[p]?.viableATCs?.forEach(a => viableATCs.add(a));
      });
      return viableATCs.has(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    if (!asc && !sccat && !scc && !ptc) return STATUS.NULL;
    const atcPathways = INDEXES.atcToPathways[code] || [];
    return atcPathways.some(p => viablePathways.has(p)) ? STATUS.VIABLE : STATUS.NON_VIABLE;
  };

  const getSccatStatus = (code) => {
    // If SCC is selected, only its parent SCCAT is viable
    if (scc) {
      const sccSccat = SCC_TO_SCCAT[scc];
      return code === sccSccat ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    // If specific pathway selected, only its SCCATs are viable
    if (pathway) {
      const data = PATHWAYS[pathway];
      return data?.viableSCCATs?.includes(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    // Check what SCCATs exist across all viable pathways
    if (viablePathways.size > 0) {
      const viableSCCATs = new Set();
      [...viablePathways].forEach(p => {
        PATHWAYS[p]?.viableSCCATs?.forEach(s => viableSCCATs.add(s));
      });
      return viableSCCATs.has(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    if (!asc && !atc && !ptc) return STATUS.NULL;
    const sccatPathways = INDEXES.sccatToPathways[code] || [];
    return sccatPathways.some(p => viablePathways.has(p)) ? STATUS.VIABLE : STATUS.NON_VIABLE;
  };

  const getSccStatus = (code) => {
    const sccSccat = SCC_TO_SCCAT[code];
    
    // If SCCAT is selected, SCC must belong to it
    if (sccat && sccSccat !== sccat) return STATUS.NON_VIABLE;
    
    // If specific pathway selected, check its SCCATs
    if (pathway) {
      const data = PATHWAYS[pathway];
      if (!data?.viableSCCATs?.includes(sccSccat)) return STATUS.NON_VIABLE;
      return STATUS.VIABLE;
    }
    
    // Check if SCC's SCCAT exists in any viable pathway
    if (viablePathways.size > 0) {
      const viableSCCATs = new Set();
      [...viablePathways].forEach(p => {
        PATHWAYS[p]?.viableSCCATs?.forEach(s => viableSCCATs.add(s));
      });
      return viableSCCATs.has(sccSccat) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    if (!asc && !sccat && !atc && !ptc) return STATUS.NULL;
    const sccatPathways = INDEXES.sccatToPathways[sccSccat] || [];
    return sccatPathways.some(p => viablePathways.has(p)) ? STATUS.VIABLE : STATUS.NON_VIABLE;
  };

  const getAscStatus = (code) => {
    if (code === '05') return STATUS.NON_VIABLE; // Always obsolete
    if (code === 'UU') return STATUS.INCOMPLETE;
    
    // If specific pathway selected, only its ASCs are viable
    if (pathway) {
      const data = PATHWAYS[pathway];
      return data?.viableASCs?.includes(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    // Check what ASCs exist across all viable pathways
    if (viablePathways.size > 0) {
      const viableASCs = new Set();
      [...viablePathways].forEach(p => {
        PATHWAYS[p]?.viableASCs?.forEach(a => viableASCs.add(a));
      });
      return viableASCs.has(code) ? STATUS.VIABLE : STATUS.NON_VIABLE;
    }
    
    if (!sccat && !scc && !atc && !ptc) return STATUS.NULL;
    const ascPathways = INDEXES.ascToPathways[code] || [];
    return ascPathways.some(p => viablePathways.has(p)) ? STATUS.VIABLE : STATUS.NON_VIABLE;
  };

  const getColor = (status) => {
    switch(status) {
      case STATUS.VIABLE: return { bg: '#dcfce7', text: '#166534', border: '#16a34a' };
      case STATUS.NON_VIABLE: return { bg: '#fee2e2', text: '#991b1b', border: '#dc2626' };
      case STATUS.INCOMPLETE: return { bg: '#fef3c7', text: '#92400e', border: '#f59e0b' };
      default: return { bg: '#1e293b', text: '#e2e8f0', border: '#475569' };
    }
  };

  const evaluate = () => {
    const infractions = [];
    const warnings = [];
    
    if (viablePathways.size === 0 && (asc || sccat || scc || atc || ptc || pathway)) {
      infractions.push('NO VIABLE PATHWAYS exist for this combination');
    }
    
    if (scc && sccat) {
      const sccSccat = SCC_TO_SCCAT[scc];
      if (sccSccat !== sccat) {
        infractions.push(`SCC ${scc} belongs to SCCAT ${sccSccat}, NOT ${sccat}`);
      }
    }
    
    if (sccat === 'LSNG' && atc && !['13', '3A'].includes(atc)) {
      infractions.push(`LSNG (Leasing) requires ATC=13 or 3A, but ATC=${atc}`);
    }
    
    if (asc === '88' && viablePathways.size > 0) {
      const nonQmlM = [...viablePathways].filter(p => p !== 'QML-M');
      if (nonQmlM.length > 0 && !viablePathways.has('QML-M')) {
        infractions.push('ASC 88 (Gov Claim) is ONLY viable for QML-M');
      }
    }
    
    if (asc === '05') {
      infractions.push('ASC 05 (Account Transferred) is OBSOLETE - cannot be compliantly reported');
    }
    
    if (!pathway && !ptc && !atc && !sccat && !scc && !asc) {
      warnings.push('No selections made');
    }
    
    setResult({
      status: infractions.length ? STATUS.NON_VIABLE : warnings.length ? STATUS.INCOMPLETE : STATUS.VIABLE,
      infractions,
      warnings,
      viablePathways: [...viablePathways]
    });
  };

  const clear = () => {
    setPathway(''); setPtc(''); setAtc(''); setSccat(''); setScc(''); setAsc('');
    setResult(null);
  };

  // When SCC changes, auto-set SCCAT
  const handleSccChange = (val) => {
    setScc(val);
    if (val && SCC_TO_SCCAT[val]) {
      setSccat(SCC_TO_SCCAT[val]);
    }
    setResult(null);
  };

  const selectStyle = (baseColor, status) => {
    const c = status && status !== STATUS.NULL ? getColor(status) : null;
    return {
      padding: '7px 8px',
      fontSize: '0.68rem',
      background: c ? c.bg : '#1e293b',
      border: `2px solid ${c ? c.border : baseColor}`,
      borderRadius: '5px',
      color: c ? c.text : '#e2e8f0',
      cursor: 'pointer',
      width: '100%',
      fontWeight: status === STATUS.VIABLE ? '700' : '400'
    };
  };

  const viableCount = viablePathways.size;

  return (
    <div style={{ minHeight: '100vh', padding: '10px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', fontFamily: 'system-ui', color: '#e2e8f0' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '10px' }}>
        <h1 style={{ fontSize: '1.2rem', fontWeight: '800', background: 'linear-gradient(135deg, #60a5fa, #a78bfa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '2px' }}>
          RY T0113@0046CST PITptcATCsccatSCCasc 6 Factors Test
        </h1>
        <div style={{ fontSize: '0.55rem', color: '#64748b' }}>FULL BI-DIRECTIONAL CASCADE | SCC→SCCAT HARD MAP | ASC→PATHWAY FILTER</div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '10px', fontSize: '0.55rem', flexWrap: 'wrap' }}>
        <span style={{ color: '#16a34a' }}>🟢 VIABLE</span>
        <span style={{ color: '#dc2626' }}>🔴 NON-VIABLE</span>
        <span style={{ color: '#f59e0b' }}>🟡 INCOMPLETE</span>
        <span style={{ color: '#6b7280' }}>⚪ UNFILTERED</span>
      </div>

      {/* Viable Counter */}
      <div style={{ textAlign: 'center', marginBottom: '10px', padding: '6px', background: viableCount > 0 ? 'rgba(22,163,74,0.15)' : 'rgba(220,38,38,0.15)', border: `2px solid ${viableCount > 0 ? '#16a34a' : '#dc2626'}`, borderRadius: '6px', maxWidth: '400px', margin: '0 auto 10px auto' }}>
        <span style={{ fontSize: '0.7rem', fontWeight: '700', color: viableCount > 0 ? '#16a34a' : '#dc2626' }}>
          {viableCount > 0 ? `✅ ${viableCount} VIABLE QPIT PATHWAY${viableCount !== 1 ? 'S' : ''}` : '❌ NO VIABLE PATHWAYS'}
        </span>
      </div>

      {/* ROW 1: PATHWAY, PTC, ATC */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '8px', maxWidth: '850px', margin: '0 auto 8px auto' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.5rem', color: '#3b82f6', fontWeight: '700', marginBottom: '2px' }}>PATHWAY (QPIT-PTC)</label>
          <select value={pathway} onChange={e => { setPathway(e.target.value); setResult(null); }} style={selectStyle('#3b82f6', pathway ? getPathwayStatus(pathway) : null)}>
            <option value="">-- Select --</option>
            {PATHWAY_OPTIONS.map(o => {
              const s = getPathwayStatus(o.code);
              return <option key={o.code} value={o.code} style={{ background: getColor(s).bg, color: getColor(s).text }}>{s === STATUS.VIABLE ? '🟢' : s === STATUS.NON_VIABLE ? '🔴' : s === STATUS.INCOMPLETE ? '🟡' : '⚪'} {o.shortLabel}</option>;
            })}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.5rem', color: '#8b5cf6', fontWeight: '700', marginBottom: '2px' }}>PTC</label>
          <select value={ptc} onChange={e => { setPtc(e.target.value); setResult(null); }} style={selectStyle('#8b5cf6', ptc ? getPtcStatus(ptc) : null)}>
            <option value="">-- Select --</option>
            {PTC_OPTIONS.map(o => {
              const s = getPtcStatus(o.code);
              return <option key={o.code} value={o.code} style={{ background: getColor(s).bg, color: getColor(s).text }}>{s === STATUS.VIABLE ? '🟢' : s === STATUS.NON_VIABLE ? '🔴' : '⚪'} {o.shortLabel}</option>;
            })}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.5rem', color: '#ec4899', fontWeight: '700', marginBottom: '2px' }}>ATC</label>
          <select value={atc} onChange={e => { setAtc(e.target.value); setResult(null); }} style={selectStyle('#ec4899', atc ? getAtcStatus(atc) : null)}>
            <option value="">-- Select --</option>
            {ATC_OPTIONS.map(o => {
              const s = getAtcStatus(o.code);
              return <option key={o.code} value={o.code} style={{ background: getColor(s).bg, color: getColor(s).text }}>{s === STATUS.VIABLE ? '🟢' : s === STATUS.NON_VIABLE ? '🔴' : '⚪'} {o.shortLabel}</option>;
            })}
          </select>
        </div>
      </div>

      {/* ROW 2: SCCAT, SCC, ASC */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '12px', maxWidth: '850px', margin: '0 auto 12px auto' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.5rem', color: '#14b8a6', fontWeight: '700', marginBottom: '2px' }}>SCCAT</label>
          <select value={sccat} onChange={e => { setSccat(e.target.value); setResult(null); }} style={selectStyle('#14b8a6', sccat ? getSccatStatus(sccat) : null)}>
            <option value="">-- Select --</option>
            {SCCAT_OPTIONS.map(o => {
              const s = getSccatStatus(o.code);
              return <option key={o.code} value={o.code} style={{ background: getColor(s).bg, color: getColor(s).text }}>{s === STATUS.VIABLE ? '🟢' : s === STATUS.NON_VIABLE ? '🔴' : '⚪'} {o.shortLabel}</option>;
            })}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.5rem', color: '#f97316', fontWeight: '700', marginBottom: '2px' }}>SCC</label>
          <select value={scc} onChange={e => handleSccChange(e.target.value)} style={selectStyle('#f97316', scc ? getSccStatus(scc) : null)}>
            <option value="">-- Select --</option>
            {SCC_OPTIONS.map(o => {
              const s = getSccStatus(o.code);
              return <option key={o.code} value={o.code} style={{ background: getColor(s).bg, color: getColor(s).text }}>{s === STATUS.VIABLE ? '🟢' : s === STATUS.NON_VIABLE ? '🔴' : '⚪'} {o.shortLabel}</option>;
            })}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.5rem', color: '#eab308', fontWeight: '700', marginBottom: '2px' }}>ASC</label>
          <select value={asc} onChange={e => { setAsc(e.target.value); setResult(null); }} style={selectStyle('#eab308', asc ? getAscStatus(asc) : null)}>
            <option value="">-- Select --</option>
            {ASC_OPTIONS.map(o => {
              const s = getAscStatus(o.code);
              return <option key={o.code} value={o.code} style={{ background: getColor(s).bg, color: getColor(s).text }}>{s === STATUS.VIABLE ? '🟢' : s === STATUS.NON_VIABLE ? '🔴' : s === STATUS.INCOMPLETE ? '🟡' : '⚪'} {o.shortLabel}</option>;
            })}
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
        <button onClick={evaluate} style={{ padding: '8px 24px', fontSize: '0.75rem', fontWeight: '700', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
          🔍 EVALUATE
        </button>
        <button onClick={clear} style={{ padding: '8px 16px', fontSize: '0.7rem', background: '#374151', color: '#9ca3af', border: '2px solid #4b5563', borderRadius: '6px', cursor: 'pointer' }}>
          ✕ CLEAR
        </button>
      </div>

      {/* Viable List */}
      {viableCount > 0 && viableCount <= 12 && (
        <div style={{ maxWidth: '650px', margin: '0 auto 10px auto', padding: '8px', background: 'rgba(22,163,74,0.1)', border: '1px solid #16a34a', borderRadius: '6px' }}>
          <div style={{ fontSize: '0.55rem', fontWeight: '700', color: '#16a34a', marginBottom: '4px' }}>VIABLE QPIT PATHWAYS:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {[...viablePathways].sort().map(p => (
              <span key={p} style={{ padding: '3px 6px', background: '#dcfce7', color: '#166534', borderRadius: '3px', fontSize: '0.6rem', fontWeight: '600' }}>{p}</span>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ maxWidth: '650px', margin: '0 auto', padding: '12px', background: getColor(result.status).bg, border: `2px solid ${getColor(result.status).border}`, borderRadius: '8px' }}>
          <h3 style={{ fontSize: '0.8rem', fontWeight: '700', color: getColor(result.status).text, marginBottom: '8px' }}>
            {result.status === STATUS.VIABLE && '✅ VIABLE'}
            {result.status === STATUS.NON_VIABLE && '❌ INFRACTION'}
            {result.status === STATUS.INCOMPLETE && '⚠️ INCOMPLETE'}
          </h3>
          {result.infractions.map((inf, i) => (
            <div key={i} style={{ padding: '5px 8px', background: '#fee2e2', borderLeft: '3px solid #dc2626', borderRadius: '3px', fontSize: '0.6rem', color: '#991b1b', marginBottom: '4px' }}>{inf}</div>
          ))}
          {result.warnings.map((w, i) => (
            <div key={i} style={{ padding: '5px 8px', background: '#fef3c7', borderLeft: '3px solid #f59e0b', borderRadius: '3px', fontSize: '0.6rem', color: '#92400e', marginBottom: '4px' }}>{w}</div>
          ))}
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.5rem', color: '#475569' }}>
        RY T0113@0046CST | 6 Factors Test | Consumer Advocacy Edition
      </div>
    </div>
  );
}
